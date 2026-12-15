package cz.banger.fit.vera

import java.time.Duration
import java.time.Instant
import kotlinx.coroutines.runBlocking
import org.junit.Assert.*
import org.junit.Test

class HealthAggregateReaderTest {
    private val now = Instant.parse("2026-01-08T00:00:00Z")
    private val both = HealthAggregateReader.Choice(true, true, true, true, true)
    private val allGrants = setOf(HealthSyncPolicy.READ_SLEEP, HealthSyncPolicy.READ_EXERCISE)

    @Test fun noConsentOrForegroundOrManualRequest() = runBlocking {
        var calls = 0
        val reader = HealthAggregateReader({ allGrants }) { _, _, _ ->
            calls++
            error("Read must not occur")
        }
        for (choice in listOf(both.copy(ownerConsent = false), both.copy(foreground = false),
            both.copy(manualRequest = false))) {
            val result = reader.read({ choice }, now)
            assertNull(result.sleep)
            assertNull(result.activity)
        }
        assertEquals(0, calls)
    }

    @Test fun partialGrantsAndMissingResult() = runBlocking {
        val calls = mutableListOf<HealthAggregateReader.Kind>()
        val reader = HealthAggregateReader({ setOf(HealthSyncPolicy.READ_SLEEP) }) { kind, start, end ->
            calls.add(kind)
            assertEquals(now.minus(Duration.ofDays(7)), start)
            assertEquals(now, end)
            HealthAggregateReader.RawObservation(null, setOf("synthetic.source"))
        }
        val result = reader.read({ both }, now)
        assertEquals(listOf(HealthAggregateReader.Kind.SLEEP), calls)
        assertNotNull(result.sleep)
        assertNull(result.sleep!!.seconds)
        assertTrue(result.sleep!!.sources.isEmpty())
        assertNull(result.activity)
    }

    @Test fun withdrawnPermissionDiscardsObservation() = runBlocking {
        var granted = allGrants
        val calls = mutableListOf<HealthAggregateReader.Kind>()
        val reader = HealthAggregateReader({ granted }) { kind, _, _ ->
            calls.add(kind)
            granted = emptySet()
            HealthAggregateReader.RawObservation(Duration.ofHours(1), setOf("synthetic.source"))
        }
        val result = reader.read({ both }, now)
        assertEquals(listOf(HealthAggregateReader.Kind.SLEEP), calls)
        assertNull(result.sleep)
        assertNull(result.activity)
    }

    @Test fun withdrawnConsentDiscardsObservation() = runBlocking {
        var choice = both
        val reader = HealthAggregateReader({ allGrants }) { _, _, _ ->
            choice = choice.copy(ownerConsent = false)
            HealthAggregateReader.RawObservation(Duration.ofHours(1), emptySet())
        }
        val result = reader.read({ choice }, now)
        assertNull(result.sleep)
        assertNull(result.activity)
    }

    @Test fun boundedValuesAndSources() = runBlocking {
        val reader = HealthAggregateReader({ allGrants }) { kind, _, _ ->
            HealthAggregateReader.RawObservation(
                if (kind == HealthAggregateReader.Kind.SLEEP) Duration.ofHours(7) else Duration.ZERO,
                setOf("synthetic.source")
            )
        }
        val result = reader.read({ both }, now)
        assertEquals(25200L, result.sleep?.seconds)
        assertEquals(0L, result.activity?.seconds)
        assertEquals(setOf("synthetic.source"), result.sleep?.sources)
    }

    @Test fun rejectsInvalidAggregate() = runBlocking {
        val reader = HealthAggregateReader({ allGrants }) { _, _, _ ->
            HealthAggregateReader.RawObservation(Duration.ofDays(8), emptySet())
        }
        try {
            reader.read({ both }, now)
            fail("Invalid duration accepted")
        } catch (_: IllegalArgumentException) {}
    }

    @Test fun providerSecurityErrorDoesNotReturnSnapshot() = runBlocking {
        val reader = HealthAggregateReader({ allGrants }) { _, _, _ ->
            throw SecurityException("synthetic revocation")
        }
        try {
            reader.read({ both }, now)
            fail("Provider error swallowed")
        } catch (_: SecurityException) {}
    }
}

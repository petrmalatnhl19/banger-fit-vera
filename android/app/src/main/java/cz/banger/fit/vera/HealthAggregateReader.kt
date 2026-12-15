package cz.banger.fit.vera

import androidx.health.connect.client.HealthConnectClient
import androidx.health.connect.client.aggregate.AggregateMetric
import androidx.health.connect.client.records.ExerciseSessionRecord
import androidx.health.connect.client.records.SleepSessionRecord
import androidx.health.connect.client.request.AggregateRequest
import androidx.health.connect.client.time.TimeRangeFilter
import java.time.Duration
import java.time.Instant

/**
 * Read-only SDK adapter. Not wired to an Activity, bridge, permission request,
 * storage or coach yet. No real data is accessed by the availability prototype.
 */
internal class HealthAggregateReader(private val client: HealthConnectClient) {
    data class Choice(
        val manualRequest: Boolean,
        val foreground: Boolean,
        val ownerConsent: Boolean,
        val sleep: Boolean,
        val activity: Boolean
    )

    data class Observation(val seconds: Long?, val sources: Set<String>)
    data class Snapshot(
        val start: Instant,
        val end: Instant,
        val sleep: Observation?,
        val activity: Observation?
    )

    private suspend fun currentScope(choice: () -> Choice): HealthSyncPolicy.Scope {
        val grants = client.permissionController.getGrantedPermissions()
        val c = choice()
        return HealthSyncPolicy.allowed(
            c.manualRequest, c.foreground, c.ownerConsent, c.sleep, c.activity, grants
        )
    }

    private suspend fun observe(
        metric: AggregateMetric<Duration>,
        start: Instant,
        end: Instant
    ): Observation {
        val result = client.aggregate(AggregateRequest(
            metrics = setOf(metric),
            timeRangeFilter = TimeRangeFilter.between(start, end)
        ))
        val value = HealthSyncPolicy.checkedDurationSeconds(result[metric], start, end)
        return Observation(value, if (value == null) emptySet()
            else result.dataOrigins.map { it.packageName }.toSet())
    }

    // Call only from a foreground, owner-initiated operation. The supplied
    // choice function must reflect live consent/foreground state on each call.
    suspend fun read(choice: () -> Choice, now: Instant = Instant.now()): Snapshot {
        val start = HealthSyncPolicy.windowStart(now)
        val initial = currentScope(choice)
        val sleep = if (initial.sleep && currentScope(choice).sleep)
            observe(SleepSessionRecord.SLEEP_DURATION_TOTAL, start, now) else null
        val activity = if (initial.exercise && currentScope(choice).exercise)
            observe(ExerciseSessionRecord.EXERCISE_DURATION_TOTAL, start, now) else null
        val final = currentScope(choice)
        // Do not return observations whose permission or consent was withdrawn.
        return Snapshot(start, now, sleep.takeIf { final.sleep }, activity.takeIf { final.exercise })
    }
}

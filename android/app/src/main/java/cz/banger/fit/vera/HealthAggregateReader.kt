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
internal class HealthAggregateReader(
    private val grants: suspend () -> Set<String>,
    private val aggregate: suspend (Kind, Instant, Instant) -> RawObservation
) {
    enum class Kind { SLEEP, ACTIVITY }
    data class RawObservation(val duration: Duration?, val sources: Set<String>)

    constructor(client: HealthConnectClient) : this(
        { client.permissionController.getGrantedPermissions() },
        { kind, start, end ->
            val metric: AggregateMetric<Duration> = when (kind) {
                Kind.SLEEP -> SleepSessionRecord.SLEEP_DURATION_TOTAL
                Kind.ACTIVITY -> ExerciseSessionRecord.EXERCISE_DURATION_TOTAL
            }
            val result = client.aggregate(AggregateRequest(
                metrics = setOf(metric),
                timeRangeFilter = TimeRangeFilter.between(start, end)
            ))
            RawObservation(result[metric], result.dataOrigins.map { it.packageName }.toSet())
        }
    )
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
        val grants = grants()
        val c = choice()
        return HealthSyncPolicy.allowed(
            c.manualRequest, c.foreground, c.ownerConsent, c.sleep, c.activity, grants
        )
    }

    private suspend fun observe(kind: Kind, start: Instant, end: Instant): Observation {
        val result = aggregate(kind, start, end)
        val value = HealthSyncPolicy.checkedDurationSeconds(result.duration, start, end)
        return Observation(value, if (value == null) emptySet() else result.sources.toSet())
    }

    // Call only from a foreground, owner-initiated operation. The supplied
    // choice function must reflect live consent/foreground state on each call.
    suspend fun read(choice: () -> Choice, now: Instant = Instant.now()): Snapshot {
        val start = HealthSyncPolicy.windowStart(now)
        val initial = currentScope(choice)
        val sleep = if (initial.sleep && currentScope(choice).sleep)
            observe(Kind.SLEEP, start, now) else null
        val activity = if (initial.exercise && currentScope(choice).exercise)
            observe(Kind.ACTIVITY, start, now) else null
        val final = currentScope(choice)
        // Do not return observations whose permission or consent was withdrawn.
        return Snapshot(start, now, sleep.takeIf { final.sleep }, activity.takeIf { final.exercise })
    }
}

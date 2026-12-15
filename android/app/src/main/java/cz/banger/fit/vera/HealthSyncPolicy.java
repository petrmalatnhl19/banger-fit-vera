package cz.banger.fit.vera;

import java.time.Duration;
import java.time.Instant;
import java.util.Objects;

/**
 * Minimal foreground-sync boundary. No access to Health Connect or persistence here.
 * Durations are optional observations, not activity targets.
 */
final class HealthSyncPolicy {
    private HealthSyncPolicy() {}

    static final String READ_SLEEP = "android.permission.health.READ_SLEEP";
    static final String READ_EXERCISE = "android.permission.health.READ_EXERCISE";
    static final Duration WINDOW = Duration.ofDays(7);

    static final class Scope {
        final boolean sleep;
        final boolean exercise;
        Scope(boolean sleep, boolean exercise) {
            this.sleep = sleep;
            this.exercise = exercise;
        }
    }

    // Re-evaluate the user's choices and current OS grants before each manual read.
    static Scope allowed(boolean manualRequest, boolean foreground, boolean ownerConsent,
                         boolean wantsSleep, boolean wantsExercise,
                         java.util.Set<String> granted) {
        Objects.requireNonNull(granted);
        boolean enabled = manualRequest && foreground && ownerConsent;
        return new Scope(enabled && wantsSleep && granted.contains(READ_SLEEP),
                         enabled && wantsExercise && granted.contains(READ_EXERCISE));
    }

    static Instant windowStart(Instant now) {
        return Objects.requireNonNull(now).minus(WINDOW);
    }

    // Missing aggregate is not zero. Reject negative or implausibly long totals.
    // The provider must already have deduplicated the observations.
    static Long checkedDurationSeconds(Duration value, Instant start, Instant end) {
        Objects.requireNonNull(start);
        Objects.requireNonNull(end);
        Duration span = Duration.between(start, end);
        if (span.isZero() || span.isNegative() || span.compareTo(WINDOW) > 0) {
            throw new IllegalArgumentException("Invalid sync window");
        }
        if (value == null) return null;
        if (value.isNegative() || value.compareTo(span) > 0) {
            throw new IllegalArgumentException("Invalid aggregate");
        }
        return value.getSeconds();
    }
}

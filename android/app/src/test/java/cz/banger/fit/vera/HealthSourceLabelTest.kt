package cz.banger.fit.vera

import org.junit.Assert.*
import org.junit.Test

class HealthSourceLabelTest {
    @Test fun noSourceDoesNotImplyGarmin() {
        assertEquals("Zdroj není uveden.", HealthSourceLabel.describe(emptySet()))
    }
    @Test fun exactGarminPackageRecognized() {
        assertEquals("Zdroj souhrnu: Garmin Connect.",
            HealthSourceLabel.describe(setOf("com.garmin.android.apps.connectmobile")))
    }
    @Test fun otherSourcesAreNotRenamedGarmin() {
        assertEquals("Zdroj souhrnu: example.other.",
            HealthSourceLabel.describe(setOf("example.other")))
        assertFalse(HealthSourceLabel.describe(setOf("com.garmin.android.apps.connectmobile.other")).contains("Garmin Connect"))
    }
    @Test fun multipleSourcesRemainVisible() {
        val label = HealthSourceLabel.describe(setOf("com.garmin.android.apps.connectmobile", "example.other"))
        assertTrue(label.contains("Garmin Connect"))
        assertTrue(label.contains("example.other"))
    }
    @Test fun invalidSourcesAreNotDisplayed() {
        assertEquals("Zdroj není uveden.", HealthSourceLabel.describe(setOf("invalid\nsource")))
        assertTrue(HealthSourceLabel.describe(setOf("example.other", "invalid\nsource")).contains("některé zdroje"))
    }
}

package cz.banger.fit.vera

import android.app.Activity
import android.os.Bundle
import android.widget.ScrollView
import android.widget.TextView

class HealthPrivacyActivity : Activity() {
    companion object {
        const val POLICY = "BANGER FIT může na výslovný pokyn zobrazit souhrn vlastního spánku a zaznamenaných aktivit za posledních sedm dní. Přístup je dobrovolný a pouze pro čtení. Souhrn zůstává v paměti této obrazovky, neukládá se, neodesílá na server a nezvyšuje tréninkovou zátěž. Oprávnění lze kdykoliv odebrat v nastavení Health Connect. Běžné ruční funkce aplikace fungují i bez propojení."
    }
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        val content = TextView(this).apply {
            text = "Soukromí – Health Connect\n\n" + POLICY
            textSize = 17f
            val p = (24 * resources.displayMetrics.density).toInt()
            setPadding(p,p,p,p)
        }
        setContentView(ScrollView(this).apply { addView(content) })
    }
}

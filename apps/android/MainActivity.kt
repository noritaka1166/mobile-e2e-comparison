package org.mobilee2e.benchmark

import android.app.Activity
import android.graphics.Color
import android.os.Bundle
import android.os.SystemClock
import android.text.InputType
import android.util.Log
import android.view.*
import android.view.inputmethod.InputMethodManager
import android.widget.*
import android.webkit.WebView
import android.webkit.WebResourceRequest
import android.webkit.WebViewClient
import org.json.JSONObject
import java.util.Locale
import kotlin.math.roundToInt

class MainActivity : Activity() {
    private val fixture by lazy {
        JSONObject(assets.open("baseline-v1.json").bufferedReader().use { it.readText() })
    }
    private lateinit var page: LinearLayout
    private fun dp(n: Int) = (n * resources.displayMetrics.density).roundToInt()
    private fun <T : View> add(view: T, key: Int): T {
        view.id = key
        page.addView(view, -1, -2)
        return view
    }
    private fun label(key: Int, value: String) = add(TextView(this), key).apply {
        text = value
        textSize = 18f
    }
    private fun field(key: Int, title: String) = add(EditText(this), key).apply {
        hint = title
        inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS
        isSingleLine = true
    }
    private fun button(key: Int, title: String, action: () -> Unit) =
        add(Button(this), key).apply {
            isAllCaps = false
            text = title
            setOnClickListener {
                getSystemService(InputMethodManager::class.java)?.hideSoftInputFromWindow(windowToken, 0)
                action()
            }
        }
    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        page = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(48), dp(16), dp(48))
        }
        setContentView(ScrollView(this).apply { addView(page) })
        val scenario = intent.getStringExtra("scenario") ?: "S01"
        val variant = intent.getStringExtra("variant") ?: "base"
        val seed = (intent.getStringExtra("seed") ?: "0").toIntOrNull()
        val valid = when (scenario) {
            "S06" -> variant in listOf("missing", "disabled")
            "S07" -> variant in listOf("base", "shift", "color")
            else -> variant == "base"
        }
        if (!valid || seed == null || seed < 0 || (scenario != "S04" && seed != 0) ||
            fixture.optInt("version") != 1) {
            label(R.id.config_error, "Invalid configuration")
            return
        }
        Log.i("Benchmark", "fixture=1 scenario=$scenario")
        when (scenario) {
            "S12" -> permission()
            "S11" -> button(R.id.hybrid_open, "Open form") { hybrid() }
            "S01", "S16" -> login()
            "S02" -> choices()
            "S03" -> {
                val ready = label(R.id.delay_ready, "Ready")
                val result = label(R.id.delay_result, "Pending")
                ready.postDelayed({
                    button(R.id.delayed_button, "Continue") { result.text = "Done" }
                }, fixture.getLong("buttonDelayMs"))
            }
            "S04" -> fetch(seed)
            "S05" -> rows()
            "S06" -> {
                val count = label(R.id.blocked_count, "0")
                if (variant == "disabled") button(R.id.blocked_button, "Blocked") {
                    count.text = "1"
                }.isEnabled = false
            }
            "S07" -> visual(variant)
            "S08" -> {
                val input = field(R.id.unicode_input, "Text")
                button(R.id.unicode_save, "Save") {
                    val saved = input.text.toString()
                    page.removeAllViews()
                    label(R.id.unicode_value, saved)
                    label(R.id.unicode_bytes, saved.toByteArray().joinToString("") { "%02x".format(it) })
                }
            }
            else -> label(R.id.config_error, "Invalid configuration")
        }
    }
    private val locationPermission = android.Manifest.permission.ACCESS_COARSE_LOCATION
    private fun allowed() = checkSelfPermission(locationPermission) ==
        android.content.pm.PackageManager.PERMISSION_GRANTED

    private fun permission() {
        label(R.id.permission_status, if (allowed()) "Granted" else "Ready")
        button(R.id.permission_request, "Request access") {
            requestPermissions(arrayOf(locationPermission), 12)
        }
    }

    override fun onRequestPermissionsResult(code: Int, permissions: Array<out String>, results: IntArray) {
        super.onRequestPermissionsResult(code, permissions, results)
        if (code == 12 && results.isNotEmpty()) {
            findViewById<TextView>(R.id.permission_status).text = if (allowed()) "Granted" else "Denied"
        }
    }

    private fun hybrid() {
        page.removeAllViews()
        val web = add(WebView(this), R.id.hybrid_web)
        web.layoutParams.height = dp(300)
        web.settings.blockNetworkLoads = true
        web.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val url = request.url
                if (request.isForMainFrame && url.scheme == "https" && url.host == "fixture.invalid" &&
                    url.path == "/save") {
                    val color = url.getQueryParameter("color")
                    if (color == "red" || color == "blue") {
                        view.post {
                            page.removeAllViews()
                            view.destroy()
                            label(R.id.hybrid_result, "Saved $color")
                        }
                    }
                }
                return true
            }
        }
        val html = assets.open("hybrid.html").bufferedReader().use { it.readText() }
        web.loadDataWithBaseURL("https://fixture.invalid/", html, "text/html", "UTF-8", null)
    }

    private fun login() {
        val login = fixture.getJSONObject("login")
        val user = field(R.id.login_user, "User")
        val code = field(R.id.login_code, "Code")
        button(R.id.login_submit, "Sign in") {
            if (user.text.toString() == login.getString("user") && code.text.toString() == login.getString("code")) {
                page.removeAllViews()
                label(R.id.home_title, "Home")
            } else if (findViewById<View>(R.id.login_error) == null) {
                label(R.id.login_error, "Invalid code")
            }
        }
    }
    private fun choices() {
        val result = label(R.id.choice_result, "Pending")
        val names = fixture.getJSONArray("duplicateLabels")
        listOf(R.id.choice_a, R.id.choice_b, R.id.choice_c).forEachIndexed { i, key ->
            val parent = page
            if (i == 1) page = add(LinearLayout(this), R.id.group_b).apply {
                importantForAccessibility = View.IMPORTANT_FOR_ACCESSIBILITY_YES
            }
            button(key, names.getString(i)) { result.text = "ABC"[i].toString() }
            page = parent
        }
    }
    private fun fetch(seed: Int) {
        val delays = fixture.getJSONArray("responseDelaysMs")
        val delay = delays.getLong(seed % delays.length())
        val count = label(R.id.fetch_count, "0")
        val result = label(R.id.fetch_result, "Pending")
        button(R.id.fetch_button, "Fetch") {
            findViewById<Button>(R.id.fetch_button).isEnabled = false
            count.text = "1"
            val loading = label(R.id.loading, "Loading")
            val start = SystemClock.elapsedRealtime()
            Log.i("Benchmark", "loading requested_ms=$delay")
            loading.postDelayed({
                page.removeView(loading)
                result.text = "Loaded"
                Log.i("Benchmark", "loaded elapsed_ms=${SystemClock.elapsedRealtime()-start}")
            }, delay)
        }
    }
    private fun rows() {
        val data = fixture.getJSONObject("list")
        val numbers = List(data.getInt("count")) { "%03d".format(Locale.ROOT, it + data.getInt("first")) }
        val list = ListView(this)
        list.setPadding(0, dp(48), 0, dp(48))
        list.adapter = object : ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, numbers) {
            override fun getView(position: Int, recycled: View?, parent: ViewGroup): View {
                val row = super.getView(position, recycled, parent) as TextView
                row.id = resources.getIdentifier("row_" + numbers[position], "id", packageName)
                row.text = "Item " + numbers[position]
                return row
            }
        }
        list.setOnItemClickListener { _, _, i, _ ->
            setContentView(page.parent as ScrollView)
            label(R.id.detail_id, numbers[i])
            label(R.id.detail_title, "Item " + numbers[i])
        }
        setContentView(list)
    }
    private fun visual(variant: String) {
        val spec = fixture.getJSONObject("visual")
        val panel = add(FrameLayout(this), R.id.visual_panel)
        panel.layoutParams = LinearLayout.LayoutParams(dp(200), dp(200))
        panel.setBackgroundColor(Color.WHITE)
        panel.contentDescription = "Visual panel"
        val square = View(this)
        square.setBackgroundColor(Color.parseColor(spec.getString(if (variant == "color") "changedColor" else "baseColor")))
        panel.addView(square, FrameLayout.LayoutParams(dp(64), dp(64)).apply {
            leftMargin = dp(68 + if (variant == "shift") spec.getInt("shiftX") else 0)
            topMargin = dp(68)
        })
    }
}

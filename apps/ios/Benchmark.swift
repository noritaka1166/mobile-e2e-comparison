import UIKit
import CoreLocation
import WebKit

@main
class App: UIResponder, UIApplicationDelegate {
    func application(_ application: UIApplication, configurationForConnecting session: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = Scene.self
        return config
    }
}

class Scene: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options: UIScene.ConnectionOptions) {
        guard let scene = scene as? UIWindowScene else { return }
        window = UIWindow(windowScene: scene)
        window?.rootViewController = Screen()
        window?.makeKeyAndVisible()
    }
}

struct Fixture: Decodable {
    struct Login: Decodable { let user, code: String }
    struct ListSpec: Decodable { let first, count: Int }
    struct Visual: Decodable { let baseColor, changedColor: String; let shiftX: CGFloat }
    let version, buttonDelayMs: Int
    let responseDelaysMs: [Int]
    let duplicateLabels: [String]
    let login: Login
    let list: ListSpec
    let visual: Visual
}

class Screen: UIViewController, UITableViewDataSource, UITableViewDelegate {
    private let stack = UIStackView()
    private var rows: [String] = []
    private let table = UITableView()
    private var locationManager: CLLocationManager?
    private var permissionStatus: UILabel?
    private var startDelay: (() -> Void)?

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .white
        let scroll = UIScrollView()
        scroll.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(scroll)
        stack.axis = .vertical
        stack.spacing = 12
        stack.translatesAutoresizingMaskIntoConstraints = false
        scroll.addSubview(stack)
        let safe = view.safeAreaLayoutGuide
        let content = scroll.contentLayoutGuide
        NSLayoutConstraint.activate([
            scroll.topAnchor.constraint(equalTo: safe.topAnchor),
            scroll.bottomAnchor.constraint(equalTo: view.keyboardLayoutGuide.topAnchor),
            scroll.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            scroll.trailingAnchor.constraint(equalTo: safe.trailingAnchor),
            stack.topAnchor.constraint(equalTo: content.topAnchor, constant: 16),
            stack.leadingAnchor.constraint(equalTo: content.leadingAnchor, constant: 16),
            stack.trailingAnchor.constraint(equalTo: content.trailingAnchor, constant: -16),
            stack.bottomAnchor.constraint(equalTo: content.bottomAnchor, constant: -16),
            stack.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor, constant: -32)
        ])
        func option(_ key: String, _ fallback: String) -> String {
            let args = CommandLine.arguments
            guard let i = args.firstIndex(of: "-" + key) else { return fallback }
            return i+1 < args.count ? args[i+1] : ""
        }
        let scenario = option("scenario", "S01")
        let variant = option("variant", "base")
        let variants = ["S06": ["missing", "disabled"], "S07": ["base", "color", "shift"]]
        guard let url = Bundle.main.url(forResource: "baseline-v1", withExtension: "json"),
              let data = try? Data(contentsOf: url),
              let f = try? JSONDecoder().decode(Fixture.self, from: data), f.version == 1,
              (variants[scenario] ?? ["base"]).contains(variant),
              let seed = Int32(option("seed", "0")), seed >= 0, seed == 0 || scenario == "S04"
        else { label("config_error", "Invalid configuration"); return }
        NSLog("Benchmark fixture=1 scenario=%@", scenario)
        switch scenario {
        case "S01", "S16": login(f.login)
        case "S12":
            let manager = CLLocationManager()
            locationManager = manager
            permissionStatus = label("permission_status", permissionText(manager))
            manager.delegate = self
            button("permission_request", "Request access") { manager.requestWhenInUseAuthorization() }
        case "S11": button("hybrid_open", "Open form") { [weak self] in self?.hybrid() }
        case "S02":
            let result = label("choice_result", "Pending")
            for (i, name) in ["a", "b", "c"].enumerated() {
                let group = UIStackView()
                group.accessibilityIdentifier = "group_b"
                if i == 1 { stack.addArrangedSubview(group) }
                button("choice_" + name, f.duplicateLabels[i], parent: i == 1 ? group : stack) {
                    result.text = name.uppercased()
                }
            }
        case "S03":
            label("delay_ready", "Ready")
            let result = label("delay_result", "Pending")
            startDelay = { [weak self] in
                DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(f.buttonDelayMs)) { [weak self] in
                    self?.button("delayed_button", "Continue") { result.text = "Done" }
                }
            }
        case "S04": fetch(f.responseDelaysMs[Int(seed) % f.responseDelaysMs.count])
        case "S05":
            rows = (0..<f.list.count).map { String(format: "%03d", f.list.first + $0) }
            table.dataSource = self
            table.delegate = self
            table.frame = view.bounds
            table.autoresizingMask = [.flexibleWidth, .flexibleHeight]
            view.addSubview(table)
        case "S06":
            let count = label("blocked_count", "0")
            if variant == "disabled" {
                button("blocked_button", "Blocked") { count.text = "1" }.isEnabled = false
            }
        case "S07": visual(f.visual, variant)
        case "S08":
            let input = field("unicode_input", "Text")
            button("unicode_save", "Save") { [weak self] in
                let saved = input.text ?? ""
                self?.clear()
                self?.label("unicode_value", saved)
                self?.label("unicode_bytes", saved.utf8.map { String(format: "%02x", $0) }.joined())
            }
        default: label("config_error", "Invalid configuration")
        }
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        startDelay?()
        startDelay = nil
    }

    private func clear() { stack.arrangedSubviews.forEach { $0.removeFromSuperview() } }

    @discardableResult
    private func label(_ id: String, _ title: String) -> UILabel {
        let item = UILabel()
        item.accessibilityIdentifier = id
        item.text = title
        item.numberOfLines = 0
        stack.addArrangedSubview(item)
        return item
    }

    private func field(_ id: String, _ title: String) -> UITextField {
        let item = UITextField()
        item.accessibilityIdentifier = id
        item.placeholder = title
        item.borderStyle = .roundedRect
        item.autocorrectionType = .no
        item.autocapitalizationType = .none
        item.spellCheckingType = .no
        stack.addArrangedSubview(item)
        return item
    }

    @discardableResult
    private func button(_ id: String, _ title: String, parent: UIStackView? = nil,
                        action: @escaping () -> Void) -> UIButton {
        let item = UIButton(type: .system)
        item.configuration = .filled()
        item.setTitle(title, for: .normal)
        item.accessibilityIdentifier = id
        item.addAction(UIAction { [weak self] _ in self?.view.endEditing(true); action() }, for: .touchUpInside)
        (parent ?? stack).addArrangedSubview(item)
        return item
    }

    private func hybrid() {
        clear()
        guard let url = Bundle.main.url(forResource: "hybrid", withExtension: "html"),
              let html = try? String(contentsOf: url, encoding: .utf8) else {
            label("config_error", "Invalid configuration")
            return
        }
        let web = WKWebView()
        web.accessibilityIdentifier = "hybrid_web"
        web.navigationDelegate = self
        stack.addArrangedSubview(web)
        web.heightAnchor.constraint(equalToConstant: 300).isActive = true
        web.loadHTMLString(html, baseURL: URL(string: "https://fixture.invalid/"))
    }

    private func login(_ spec: Fixture.Login) {
        let user = field("login_user", "User")
        let code = field("login_code", "Code")
        button("login_submit", "Sign in") { [weak self] in
            guard let self else { return }
            if user.text == spec.user && code.text == spec.code {
                clear()
                label("home_title", "Home")
            } else if stack.arrangedSubviews.last?.accessibilityIdentifier != "login_error" {
                label("login_error", "Invalid code")
            }
        }
    }

    private func fetch(_ ms: Int) {
        let count = label("fetch_count", "0")
        let result = label("fetch_result", "Pending")
        button("fetch_button", "Fetch") { [weak self] in
            guard let self else { return }
            (stack.arrangedSubviews.last as? UIButton)?.isEnabled = false
            count.text = "1"
            let loading = label("loading", "Loading")
            let start = ProcessInfo.processInfo.systemUptime
            NSLog("Benchmark loading requested_ms=%d", ms)
            DispatchQueue.main.asyncAfter(deadline: .now() + .milliseconds(ms)) {
                loading.removeFromSuperview()
                result.text = "Loaded"
                NSLog("Benchmark loaded elapsed_ms=%.2f", (ProcessInfo.processInfo.systemUptime-start)*1000)
            }
        }
    }

    func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int { rows.count }
    func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        let cell = tableView.dequeueReusableCell(withIdentifier: "row") ??
            UITableViewCell(style: .default, reuseIdentifier: "row")
        let number = rows[indexPath.row]
        cell.accessibilityIdentifier = "row_" + number
        cell.textLabel?.text = "Item " + number
        return cell
    }
    func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        table.removeFromSuperview()
        label("detail_id", rows[indexPath.row])
        label("detail_title", "Item " + rows[indexPath.row])
    }

    private func visual(_ spec: Fixture.Visual, _ variant: String) {
        stack.alignment = .leading
        let panel = UIView()
        panel.isAccessibilityElement = true
        panel.accessibilityIdentifier = "visual_panel"
        panel.accessibilityLabel = "Visual panel"
        panel.backgroundColor = .white
        stack.addArrangedSubview(panel)
        panel.widthAnchor.constraint(equalToConstant: 200).isActive = true
        panel.heightAnchor.constraint(equalToConstant: 200).isActive = true
        let x = 68 + (variant == "shift" ? spec.shiftX : 0)
        let square = UIView(frame: CGRect(x: x, y: 68, width: 64, height: 64))
        let hex = variant == "color" ? spec.changedColor : spec.baseColor
        let rgb = Int(hex.dropFirst(), radix: 16)!
        square.backgroundColor = UIColor(red: CGFloat(rgb >> 16)/255, green: CGFloat((rgb >> 8) & 255)/255,
                                         blue: CGFloat(rgb & 255)/255, alpha: 1)
        panel.addSubview(square)
    }
}

extension Screen: WKNavigationDelegate {
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if action.navigationType == .other {
            decisionHandler(.allow)
            return
        }
        decisionHandler(.cancel)
        guard action.navigationType == .formSubmitted, action.targetFrame?.isMainFrame == true,
              let url = action.request.url, url.scheme == "https", url.host == "fixture.invalid",
              url.path == "/save",
              let color = URLComponents(url: url, resolvingAgainstBaseURL: false)?
                .queryItems?.first(where: { $0.name == "color" })?.value,
              ["red", "blue"].contains(color) else { return }
        clear()
        label("hybrid_result", "Saved " + color)
    }
}

extension Screen: CLLocationManagerDelegate {
    private func permissionText(_ manager: CLLocationManager) -> String {
        switch manager.authorizationStatus {
        case .notDetermined: return "Ready"
        case .authorizedAlways, .authorizedWhenInUse: return "Granted"
        case .denied: return "Denied"
        default: return "Unavailable"
        }
    }

    func locationManagerDidChangeAuthorization(_ manager: CLLocationManager) {
        permissionStatus?.text = permissionText(manager)
    }
}

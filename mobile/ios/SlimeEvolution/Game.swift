import UIKit
import WebKit
import UniformTypeIdentifiers

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    func application(
        _ application: UIApplication,
        configurationForConnecting session: UISceneSession,
        options connectionOptions: UIScene.ConnectionOptions
    ) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: nil, sessionRole: session.role)
        config.delegateClass = SceneDelegate.self
        return config
    }
}

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(
        _ scene: UIScene,
        willConnectTo session: UISceneSession,
        options connectionOptions: UIScene.ConnectionOptions
    ) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = GameViewController()
        self.window = window
        window.makeKeyAndVisible()
    }

    func sceneDidBecomeActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = true
    }

    func sceneWillResignActive(_ scene: UIScene) {
        UIApplication.shared.isIdleTimerDisabled = false
    }
}

final class GameViewController: UIViewController, WKNavigationDelegate {
    private let start = URL(string: "slime-app://localhost/index.html")!

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var supportedInterfaceOrientations: UIInterfaceOrientationMask { .landscape }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.setURLSchemeHandler(GameAssets(), forURLScheme: "slime-app")
        let web = WKWebView(frame: .zero, configuration: config)
        web.navigationDelegate = self
        web.allowsLinkPreview = false
        web.scrollView.bounces = false
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.pinchGestureRecognizer?.isEnabled = false
        web.isOpaque = false
        web.backgroundColor = UIColor(red: 0.03, green: 0.125, blue: 0.21, alpha: 1)
        view = web
        web.load(URLRequest(url: start))
    }

    func webView(
        _ webView: WKWebView,
        decidePolicyFor action: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        decisionHandler(action.request.url == start ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.load(URLRequest(url: start))
    }
}

// A bundled origin allows ES modules and persistent storage without a server.
final class GameAssets: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL!
        .appendingPathComponent("game", isDirectory: true).standardizedFileURL

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url,
              url.host == "localhost", url.port == nil, url.user == nil,
              task.request.httpMethod == "GET",
              let name = url.path(percentEncoded: true).removingPercentEncoding,
              name.hasPrefix("/"), !name.contains(".."),
              !name.contains("\\"), !name.contains("\0")
        else {
            task.didFailWithError(URLError(.badURL))
            return
        }

        let file = root.appendingPathComponent(String(name.dropFirst())).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/") else {
            task.didFailWithError(URLError(.noPermissionsToReadFile))
            return
        }

        do {
            let data = try Data(contentsOf: file, options: .mappedIfSafe)
            let headers = [
                "Content-Type": mime(file.pathExtension.lowercased()),
                "Content-Length": String(data.count),
                "Access-Control-Allow-Origin": "*",
                "Cache-Control": "no-store"
            ]
            guard let response = HTTPURLResponse(url: url, statusCode: 200,
                                                 httpVersion: "HTTP/1.1", headerFields: headers)
            else {
                task.didFailWithError(URLError(.badServerResponse))
                return
            }
            task.didReceive(response)
            task.didReceive(data)
            task.didFinish()
        } catch {
            task.didFailWithError(error)
        }
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {
        // File reads are synchronous. There is no outstanding transfer to cancel.
    }

    private func mime(_ ext: String) -> String {
        switch ext {
        case "html": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript"
        case "css": return "text/css"
        case "webmanifest": return "application/manifest+json"
        case "woff2": return "font/woff2"
        case "glb": return "model/gltf-binary"
        case "wasm": return "application/wasm"
        case "webp": return "image/webp"
        default:
            return UTType(filenameExtension: ext)?.preferredMIMEType ?? "application/octet-stream"
        }
    }
}

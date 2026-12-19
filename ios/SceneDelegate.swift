import UIKit

@objc(SceneDelegate)
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?
  private var hasStartedReactNative = false

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else { return }
    guard let appDelegate = UIApplication.shared.delegate as? AppDelegate else { return }

    let sceneWindow = UIWindow(windowScene: windowScene)
    sceneWindow.backgroundColor = .white

    // Attach window before starting React Native so BootSplash/RootView render into it
    appDelegate.window = sceneWindow
    self.window = sceneWindow

    if !hasStartedReactNative, let factory = appDelegate.reactNativeFactory {
      hasStartedReactNative = true
      factory.startReactNative(
        withModuleName: "follow",
        in: sceneWindow,
        launchOptions: appDelegate.launchOptions
      )
    }

    sceneWindow.makeKeyAndVisible()
  }
}
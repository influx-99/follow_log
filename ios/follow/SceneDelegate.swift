import UIKit

@objc(SceneDelegate)
class SceneDelegate: UIResponder, UIWindowSceneDelegate {
  var window: UIWindow?

  func scene(
    _ scene: UIScene,
    willConnectTo session: UISceneSession,
    options connectionOptions: UIScene.ConnectionOptions
  ) {
    guard let windowScene = scene as? UIWindowScene else { return }
    guard let appDelegate = UIApplication.shared.delegate as? AppDelegate else { return }

    let sceneWindow = UIWindow(windowScene: windowScene)
    sceneWindow.backgroundColor = .white
    appDelegate.window = sceneWindow
    window = sceneWindow

    if let factory = appDelegate.reactNativeFactory {
      factory.startReactNative(
        withModuleName: "follow",
        in: sceneWindow,
        launchOptions: appDelegate.launchOptions
      )
    }

    sceneWindow.makeKeyAndVisible()
  }
}
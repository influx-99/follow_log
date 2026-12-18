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

    let sceneWindow: UIWindow
    if let existingWindow = appDelegate.window {
      sceneWindow = existingWindow
      sceneWindow.windowScene = windowScene
    } else {
      sceneWindow = UIWindow(windowScene: windowScene)
      appDelegate.window = sceneWindow
    }

    window = sceneWindow

    if sceneWindow.rootViewController == nil, let factory = appDelegate.reactNativeFactory {
      factory.startReactNative(
        withModuleName: "follow",
        in: sceneWindow,
        launchOptions: nil
      )
    }

    sceneWindow.makeKeyAndVisible()
  }

  func sceneDidBecomeActive(_ scene: UIScene) {
    window?.makeKeyAndVisible()
  }
}
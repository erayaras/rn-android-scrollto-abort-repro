package com.reproducerapp

import com.facebook.react.R
import com.facebook.react.ViewManagerOnDemandReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.BaseReactPackage
import com.facebook.react.module.model.ReactModuleInfoProvider
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewManager
import com.facebook.react.views.scroll.ReactScrollView
import com.facebook.react.views.scroll.ReactScrollViewManager

/**
 * React Native's own scroll view with the proposed repair, switched on by `nativeID="repaired"`, so
 * that one build shows both. Without that name it only calls `super`.
 */
class RepairedScrollView(context: ThemedReactContext) : ReactScrollView(context) {
  override fun abortAnimation() {
    super.abortAnimation()
    if (getTag(R.id.view_tag_native_id) != "repaired") return
    getFlingAnimator().cancel()
    reactScrollViewScrollState.isCanceled = false
  }
}

class RepairedScrollViewManager : ReactScrollViewManager() {
  override fun createViewInstance(context: ThemedReactContext): ReactScrollView =
      RepairedScrollView(context)
}

/** Stands before React Native's own package in `MainApplication`, so its `RCTScrollView` is taken. */
class RepairedScrollViewPackage : BaseReactPackage(), ViewManagerOnDemandReactPackage {
  override fun getViewManagerNames(reactContext: ReactApplicationContext): Collection<String> =
      listOf(ReactScrollViewManager.REACT_CLASS)

  override fun createViewManager(
      reactContext: ReactApplicationContext,
      viewManagerName: String,
  ): ViewManager<in Nothing, in Nothing>? =
      if (viewManagerName == ReactScrollViewManager.REACT_CLASS) RepairedScrollViewManager() else null

  override fun getModule(name: String, reactContext: ReactApplicationContext): NativeModule? = null

  override fun getReactModuleInfoProvider(): ReactModuleInfoProvider =
      ReactModuleInfoProvider { emptyMap() }
}

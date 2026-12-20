package org.inaturalist.seek

import android.app.Activity
import android.content.Intent
import android.os.Handler
import android.os.Looper
import com.facebook.react.bridge.BaseActivityEventListener
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CollectionFileExportModule(private val context: ReactApplicationContext) :
    ReactContextBaseJavaModule(context) {
    private var pending: Promise? = null
    private var content: String? = null
    private val exportRequestCode = 9417

    init {
        context.addActivityEventListener(object : BaseActivityEventListener() {
            override fun onActivityResult(activity: Activity, requestCode: Int, resultCode: Int, data: Intent?) {
                if (requestCode != exportRequestCode) return
                val promise = pending ?: return
                val text = content
                pending = null
                content = null
                if (resultCode != Activity.RESULT_OK) {
                    promise.resolve(false)
                    return
                }
                val uri = data?.data
                if (uri == null || text == null) {
                    promise.reject("EXPORT_FAILED", "Document destination unavailable")
                    return
                }
                try {
                    val stream = context.contentResolver.openOutputStream(uri, "wt")
                        ?: throw IllegalStateException("Unable to open destination")
                    stream.use { it.write(text.toByteArray(Charsets.UTF_8)) }
                    promise.resolve(true)
                } catch (error: Exception) {
                    promise.reject("EXPORT_FAILED", error)
                }
            }
        })
    }

    override fun getName() = "CollectionFileExport"

    @ReactMethod
    fun save(filename: String, mime: String, text: String, promise: Promise) {
        Handler(Looper.getMainLooper()).post {
            if (pending != null) {
                promise.reject("EXPORT_BUSY", "An export is already in progress")
                return@post
            }
            val activity = context.currentActivity
            if (activity == null) {
                promise.reject("EXPORT_FAILED", "No active screen")
                return@post
            }
            pending = promise
            content = text
            try {
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = mime
                    putExtra(Intent.EXTRA_TITLE, filename)
                }
                activity.startActivityForResult(intent, exportRequestCode)
            } catch (error: Exception) {
                pending = null
                content = null
                promise.reject("EXPORT_FAILED", error)
            }
        }
    }
}

package com.sahayak.app;
import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
@CapacitorPlugin(name = "PulseEdgeDevice")
public class PulseEdgeDevicePlugin extends Plugin {
 @PluginMethod public void dial(PluginCall call) {
  String number = call.getString("number", "");
  if (!number.matches("\\+?[0-9]{3,15}")) { call.reject("Invalid number"); return; }
  getActivity().runOnUiThread(() -> { JSObject result = new JSObject(); try {
   getActivity().startActivity(new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null)));
   result.put("opened", true);
  } catch (Exception e) { result.put("opened", false); } call.resolve(result); });
 }
}

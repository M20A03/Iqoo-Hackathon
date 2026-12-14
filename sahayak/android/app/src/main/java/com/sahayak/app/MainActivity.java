package com.sahayak.app;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
 @Override public void onCreate(Bundle savedInstanceState) {
  registerPlugin(PulseEdgeDevicePlugin.class);
  registerPlugin(PulseEdgeToolsPlugin.class);
  super.onCreate(savedInstanceState);
 }
}

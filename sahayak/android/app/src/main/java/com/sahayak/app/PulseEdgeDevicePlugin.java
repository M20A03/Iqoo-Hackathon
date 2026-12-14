package com.sahayak.app;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.provider.Settings;
import java.util.ArrayList;
import java.util.Locale;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.PermissionState;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(name = "PulseEdgeDevice", permissions = {@Permission(alias = "microphone", strings = {Manifest.permission.RECORD_AUDIO})})
public class PulseEdgeDevicePlugin extends Plugin {
 private final Handler handler = new Handler(Looper.getMainLooper());
 private final Runnable recognitionTimeout = () -> finishRecognition(null, "Speech recognition timed out. Try again or type.");
 private int ttsGeneration = 0;
 private SpeechRecognizer recognizer;
 private PluginCall recognitionCall;
 private PluginCall permissionCall;
 private TextToSpeech tts;
 private boolean ttsReady = false;
 private PluginCall pendingSpeech;
 private boolean paused = false;
 private final Runnable speechInitTimeout = () -> { stopSpeechInternal(); if (tts != null && !ttsReady) { ttsGeneration++; tts.shutdown(); tts = null; } };
 private JSObject result(String key, boolean value) { JSObject r = new JSObject(); r.put(key, value); return r; }
 @PluginMethod public void dial(PluginCall call) {
  String number = call.getString("number", "");
  if (!number.isEmpty() && !number.matches("\\+?[0-9]{3,15}")) { call.reject("Invalid number"); return; }
  getActivity().runOnUiThread(() -> { try {
   getActivity().startActivity(number.isEmpty() ? new Intent(Intent.ACTION_DIAL) : new Intent(Intent.ACTION_DIAL, Uri.fromParts("tel", number, null)));
   call.resolve(result("opened", true));
  } catch (Exception e) { call.resolve(result("opened", false)); } });
 }
 @PluginMethod public void openAccessibilitySettings(PluginCall call) {
  getActivity().runOnUiThread(() -> { try { getActivity().startActivity(new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)); call.resolve(result("opened", true)); } catch (Exception e) { call.resolve(result("opened", false)); } });
 }
 @PluginMethod public void recognize(PluginCall call) {
  getActivity().runOnUiThread(() -> {
   if (paused || recognitionCall != null || permissionCall != null) { call.reject("Speech input unavailable or already active."); return; }
   if (getPermissionState("microphone") != PermissionState.GRANTED) { permissionCall = call; requestPermissionForAlias("microphone", call, "microphonePermission"); return; }
   startRecognition(call);
  });
 }
 @PermissionCallback private void microphonePermission(PluginCall call) {
  if (permissionCall == null || !permissionCall.getCallbackId().equals(call.getCallbackId())) return;
  permissionCall = null;
  if (getPermissionState("microphone") != PermissionState.GRANTED) { call.reject("Microphone permission denied. Use typed commands."); return; }
  startRecognition(call);
 }
 private void cancelPendingPermission() {
  if (permissionCall != null) { PluginCall previous = permissionCall; permissionCall = null; previous.reject("Permission request cancelled. Tap microphone again when ready."); }
 }
 private void startRecognition(PluginCall call) {
  getActivity().runOnUiThread(() -> {
   if (paused || recognitionCall != null) { call.reject("Recognition unavailable or already active."); return; }
   if (!SpeechRecognizer.isRecognitionAvailable(getContext())) { call.reject("No Android speech recognition service. Use typed commands."); return; }
   try {
    stopSpeechInternal();
    recognitionCall = call;
    recognizer = SpeechRecognizer.createSpeechRecognizer(getContext());
    recognizer.setRecognitionListener(new RecognitionListener() {
     public void onReadyForSpeech(Bundle b) {}
     public void onBeginningOfSpeech() {}
     public void onRmsChanged(float f) {}
     public void onBufferReceived(byte[] b) {}
     public void onEndOfSpeech() {}
     public void onPartialResults(Bundle b) {}
     public void onEvent(int i, Bundle b) {}
     public void onError(int code) { if (recognitionCall == call) finishRecognition(null, "Speech recognition ended (code " + code + "). Try again or type."); }
     public void onResults(Bundle b) {
      if (recognitionCall != call) return;
      ArrayList<String> values = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
      finishRecognition(values == null || values.isEmpty() ? null : values.get(0), "No speech detected.");
     }
    });
    Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
    intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, call.getString("language", "en-IN"));
    intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
    intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1);
    handler.removeCallbacks(recognitionTimeout);
   handler.postDelayed(recognitionTimeout, 25000);
   recognizer.startListening(intent);
   } catch (Exception e) { if (recognitionCall == call) finishRecognition(null, "Cannot start microphone."); else call.reject("Cannot start microphone."); }
  });
 }
 private void finishRecognition(String transcript, String error) {
  handler.removeCallbacks(recognitionTimeout);
  PluginCall current = recognitionCall; recognitionCall = null;
  SpeechRecognizer previous = recognizer; recognizer = null;
  if (previous != null) { try { previous.cancel(); previous.destroy(); } catch (Exception ignored) {} }
  if (current != null) { if (transcript == null) current.reject(error); else { JSObject r = new JSObject(); r.put("transcript", transcript); current.resolve(r); } }
 }
 @PluginMethod public void cancelRecognition(PluginCall call) {
  getActivity().runOnUiThread(() -> { cancelPendingPermission(); finishRecognition(null, "Recognition cancelled."); call.resolve(); });
 }
 @PluginMethod public void speak(PluginCall call) {
  getActivity().runOnUiThread(() -> {
   String text = call.getString("text", "").trim();
   if (paused || text.isEmpty() || text.length() > 4000) { call.reject("Speech unavailable or invalid text."); return; }
   cancelPendingPermission();
   finishRecognition(null, "Recognition stopped for speech.");
   stopSpeechInternal();
   pendingSpeech = call;
   if (tts == null) {
    final int generation = ++ttsGeneration;
    handler.postDelayed(speechInitTimeout, 15000);
    tts = new TextToSpeech(getContext(), status -> handler.post(() -> {
     if (tts == null || generation != ttsGeneration) return;
     handler.removeCallbacks(speechInitTimeout);
     ttsReady = status == TextToSpeech.SUCCESS;
     if (ttsReady) flushSpeech(); else { stopSpeechInternal(); tts.shutdown(); tts = null; }
    }));
   } else if (ttsReady) flushSpeech();
   else { handler.removeCallbacks(speechInitTimeout); handler.postDelayed(speechInitTimeout, 15000); }
  });
 }
 private void flushSpeech() {
  PluginCall call = pendingSpeech; pendingSpeech = null;
  if (call == null) return;
  if (tts == null || paused) { call.reject("Speech unavailable."); return; }
  int language = tts.setLanguage(Locale.forLanguageTag(call.getString("language", "en-IN")));
  if (language == TextToSpeech.LANG_MISSING_DATA || language == TextToSpeech.LANG_NOT_SUPPORTED) { call.reject("Speech language unavailable. Install a voice in Android settings."); return; }
  tts.setSpeechRate(0.9f);
  int code = tts.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, null, "pulseedge-" + System.nanoTime());
  if (code == TextToSpeech.SUCCESS) call.resolve(result("started", true)); else call.reject("Speech engine could not start.");
 }
 private void stopSpeechInternal() {
  if (pendingSpeech != null) { PluginCall previous = pendingSpeech; pendingSpeech = null; previous.reject("Speech cancelled."); }
  if (tts != null && ttsReady) tts.stop();
 }
 @PluginMethod public void stopSpeech(PluginCall call) { getActivity().runOnUiThread(() -> { stopSpeechInternal(); call.resolve(); }); }
 @Override protected void handleOnPause() { paused = true; cancelPendingPermission(); finishRecognition(null, "Application inactive."); stopSpeechInternal(); }
 @Override protected void handleOnResume() { paused = false; }
 @Override protected void handleOnDestroy() { handler.removeCallbacksAndMessages(null); ttsGeneration++; cancelPendingPermission(); finishRecognition(null, "Application closed."); stopSpeechInternal(); if (tts != null) { tts.shutdown(); tts = null; } ttsReady = false; }
}

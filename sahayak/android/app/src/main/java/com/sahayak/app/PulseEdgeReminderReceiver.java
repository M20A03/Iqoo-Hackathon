package com.sahayak.app;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
public class PulseEdgeReminderReceiver extends BroadcastReceiver {
 @Override public void onReceive(Context context,Intent intent){
  NotificationManager manager=(NotificationManager)context.getSystemService(Context.NOTIFICATION_SERVICE);
  if(manager==null||!manager.areNotificationsEnabled())return;
  String channel="pulseedge_silent_reminders";
  if(Build.VERSION.SDK_INT>=26){NotificationChannel c=new NotificationChannel(channel,"Silent routine reminders",NotificationManager.IMPORTANCE_LOW);c.setSound(null,null);c.enableVibration(false);manager.createNotificationChannel(c);}
  PendingIntent open=PendingIntent.getActivity(context,2,new Intent(context,MainActivity.class),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  Notification.Builder builder=Build.VERSION.SDK_INT>=26?new Notification.Builder(context,channel):new Notification.Builder(context);
  try{manager.notify(4101,builder.setSmallIcon(android.R.drawable.ic_popup_reminder).setContentTitle("PulseEdge routine reminder").setContentText("Open PulseEdge to review your routine.").setContentIntent(open).setAutoCancel(true).setDefaults(0).setPriority(Notification.PRIORITY_LOW).setVisibility(Notification.VISIBILITY_PRIVATE).build());}catch(SecurityException ignored){}
 }
}

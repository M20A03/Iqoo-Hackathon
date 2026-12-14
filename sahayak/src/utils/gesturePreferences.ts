export const gestureKeys=['HEAD_NOD_DOWN','HEAD_TILT_UP','BLINK_LEFT','BLINK_RIGHT','SMILE','HEAD_LEFT','HEAD_RIGHT'] as const;
export type GestureKey=typeof gestureKeys[number];
export const gestureActions=['none','scroll down','scroll up','go home','read screen','stop audio'] as const;
export type GestureAction=typeof gestureActions[number];
export type GestureMap=Record<GestureKey,GestureAction>;
export const gestureLabels:Record<GestureKey,string>={HEAD_NOD_DOWN:'Head nod down',HEAD_TILT_UP:'Head tilt up',BLINK_LEFT:'Left wink',BLINK_RIGHT:'Right wink',SMILE:'Smile',HEAD_LEFT:'Head left',HEAD_RIGHT:'Head right'};
export const defaultGestures:GestureMap={HEAD_NOD_DOWN:'scroll down',HEAD_TILT_UP:'scroll up',BLINK_LEFT:'none',BLINK_RIGHT:'none',SMILE:'none',HEAD_LEFT:'none',HEAD_RIGHT:'none'};
export function validGestureMap(value:unknown):GestureMap{
 const result={...defaultGestures};
 if(value&&typeof value==='object')for(const key of gestureKeys){const action=(value as Record<string,unknown>)[key];if(gestureActions.some(v=>v===action))result[key]=action as GestureAction;}
 return result;
}

export interface FaceScores {left:number;right:number;smile:number;pitch:number;yaw:number}
export const zeroScores:FaceScores={left:0,right:0,smile:0,pitch:0,yaw:0};
export type FaceSignalKey='winkLeft'|'winkRight'|'smile'|'headNodDown'|'headTiltUp'|'headLeft'|'headRight'|'blinkBoth';
export type PersonalThresholds=Partial<Record<FaceSignalKey,number>>;
export function signalRange(key:FaceSignalKey,s:FaceScores,b:FaceScores){
 switch(key){case 'winkLeft':return s.left-b.left;case 'winkRight':return s.right-b.right;case 'smile':return s.smile-b.smile;case 'headNodDown':return s.pitch-b.pitch;case 'headTiltUp':return b.pitch-s.pitch;case 'headLeft':return b.yaw-s.yaw;case 'headRight':return s.yaw-b.yaw;case 'blinkBoth':return Math.min(s.left-b.left,s.right-b.right);}
}
export function calibratedThreshold(key:FaceSignalKey,peak:number){const head=key.startsWith('head');const minimum=head?.035:.16;if(!Number.isFinite(peak)||peak<minimum)return null;return Math.max(head?.025:.10,Math.min(head?.25:.65,peak*.55));}
export function classifyFace(s:FaceScores,base:FaceScores,sensitivity:number,threshold=0.38,personal:PersonalThresholds={}){
 const l=Math.max(0,s.left-base.left),r=Math.max(0,s.right-base.right);
 const lt=personal.winkLeft??threshold,rt=personal.winkRight??threshold,bt=personal.blinkBoth??threshold;
 const both=l>=bt&&r>=bt;
 return {winkLeft:!both&&l>=lt&&l-r>=Math.min(.15,lt*.4),winkRight:!both&&r>=rt&&r-l>=Math.min(.15,rt*.4),blinkBoth:both,smile:!both&&l<lt&&r<rt&&s.smile-base.smile>=(personal.smile??threshold*.75),headNodDown:s.pitch-base.pitch>(personal.headNodDown??sensitivity),headTiltUp:s.pitch-base.pitch< -(personal.headTiltUp??sensitivity),headLeft:s.yaw-base.yaw< -(personal.headLeft??sensitivity),headRight:s.yaw-base.yaw>(personal.headRight??sensitivity)};
}
export function intentionalBlink(duration:number,minimum:number,trackingValid:boolean){return trackingValid&&duration>=minimum&&duration<8000;}

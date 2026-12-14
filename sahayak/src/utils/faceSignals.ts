export interface FaceScores {left:number;right:number;smile:number;pitch:number;yaw:number}
export const zeroScores:FaceScores={left:0,right:0,smile:0,pitch:0,yaw:0};
export function classifyFace(s:FaceScores,base:FaceScores,sensitivity:number,threshold=0.38){
 const l=Math.max(0,s.left-base.left),r=Math.max(0,s.right-base.right);
 const both=l>=threshold&&r>=threshold;
 return {winkLeft:!both&&l>=threshold&&l-r>=0.15,winkRight:!both&&r>=threshold&&r-l>=0.15,blinkBoth:both,smile:!both&&l<threshold&&r<threshold&&s.smile-base.smile>=threshold*0.75,headNodDown:s.pitch-base.pitch>sensitivity,headTiltUp:s.pitch-base.pitch< -sensitivity,headLeft:s.yaw-base.yaw< -sensitivity,headRight:s.yaw-base.yaw>sensitivity};
}
export function intentionalBlink(duration:number,minimum:number,trackingValid:boolean){return trackingValid&&duration>=minimum&&duration<8000;}

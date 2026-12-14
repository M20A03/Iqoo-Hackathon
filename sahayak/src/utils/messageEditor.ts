export type MessageSnapshot={text:string;cursor:number};
export type MessageEditor=MessageSnapshot&{undo:MessageSnapshot[]};
export type EditAction={type:'insert';value:string}|{type:'backspace'|'clear'|'undo'|'left'|'right'};
export const initialEditor:MessageEditor={text:'',cursor:0,undo:[]};
export function editMessage(state:MessageEditor,action:EditAction):MessageEditor{
 const chars=Array.from(state.text),cursor=Math.min(chars.length,Math.max(0,state.cursor));
 if(action.type==='left'||action.type==='right')return {...state,cursor:Math.min(chars.length,Math.max(0,cursor+(action.type==='left'?-1:1)))};
 if(action.type==='undo'){const last=state.undo[state.undo.length-1];return last?{...last,undo:state.undo.slice(0,-1)}:state;}
 let next=chars,nextCursor=cursor;
 if(action.type==='clear'){next=[];nextCursor=0;}
 else if(action.type==='backspace'){if(cursor===0)return state;next=[...chars.slice(0,cursor-1),...chars.slice(cursor)];nextCursor=cursor-1;}
 else if(action.type==='insert'){const inserted=Array.from(action.value).slice(0,Math.max(0,1000-chars.length));next=[...chars.slice(0,cursor),...inserted,...chars.slice(cursor)];nextCursor=cursor+inserted.length;}
 if(next.join('')===state.text)return state;
 return {text:next.join(''),cursor:nextCursor,undo:[...state.undo,{text:state.text,cursor}].slice(-20)};
}

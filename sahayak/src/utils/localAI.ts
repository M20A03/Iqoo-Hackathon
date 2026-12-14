import {parseCommand,type Command} from './commands';
export interface AIResponse{type:string;response:string;command:Command;logs:string[]}
export function processCommand(transcript:string,_currentScreenContext?:string):AIResponse{
 const command=parseCommand(transcript);
 const response=command.action==='UNKNOWN'||command.action==='NLP_PARSED'?'Command not recognised. Use a supported shortcut or try a shorter phrase.':'Command recognised. Actual execution depends on the selected control and device permissions.';
 return {type:command.action,response,command,logs:[]};
}

import { Component, type ReactNode } from 'react';
export class RecoveryBoundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<main role="alert" style={{maxWidth:480,margin:'64px auto',padding:24,fontFamily:'system-ui'}}><h1>PulseEdge could not open this screen</h1><p>Restart the workspace to recover. Your saved data has not been cleared.</p><button onClick={()=>window.location.reload()} style={{padding:16}}>Restart workspace</button></main>:this.props.children;}
}

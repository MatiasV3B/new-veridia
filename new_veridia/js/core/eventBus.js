// Bus simple para separar sistemas sin acoplarlos.
export class EventBus{constructor(){this.events=new Map()}on(n,f){if(!this.events.has(n))this.events.set(n,new Set());this.events.get(n).add(f);return()=>this.events.get(n)?.delete(f)}emit(n,data){for(const f of this.events.get(n)||[])f(data)}}

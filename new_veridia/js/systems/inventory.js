export class Inventory {
 constructor(){this.player=[{id:'pistola',name:'Pistola',weight:2.2,qty:1},{id:'municion',name:'Munición',weight:.04,qty:36},{id:'telefono',name:'Teléfono táctico',weight:.4,qty:1},{id:'ganzua',name:'Kit de acceso',weight:.8,qty:1}];this.backpack=[];this.trunk=[];this.stash=[{id:'vendaje',name:'Vendaje',weight:.3,qty:3}];this.max={player:18,backpack:28,trunk:60,stash:100};this.mode='player'}
 weight(list){return list.reduce((s,x)=>s+x.weight*x.qty,0)}
}

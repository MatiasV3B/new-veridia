export class Inventory {
 constructor(){this.player=[{id:'pistola',name:'Pistola',weight:2.2,qty:1},{id:'municion',name:'Munición',weight:0.04,qty:36},{id:'telefono',name:'Teléfono táctico',weight:.4,qty:1},{id:'ganzua',name:'Kit de acceso',weight:.8,qty:1}];this.backpack=[];this.trunk=[];this.stash=[{id:'vendaje',name:'Vendaje',weight:.3,qty:3}];this.max={player:18,backpack:28,trunk:60,stash:100};this.mode='player'}
 all(){return [...this.player,...this.backpack]}
 weight(list){return list.reduce((s,x)=>s+x.weight*x.qty,0)}
 add(list,item){const total=this.weight(list)+item.weight*item.qty;if(total>this.max[this.mode])return false;list.push({...item});return true}
 transfer(from,to,index){const item=from[index];if(!item)return false;const dest=this.mode==='player'?this.backpack:this.player;const cap=this.mode==='player'?this.max.backpack:this.max.player;if(this.weight(dest)+item.weight*item.qty>cap)return false;dest.push(item);from.splice(index,1);return true}
}

const KEY='newVeridia.save.v1';
export const SaveSystem={save(state){const payload={version:1,savedAt:new Date().toISOString(),state:JSON.parse(JSON.stringify(state))};localStorage.setItem(KEY,JSON.stringify(payload));return payload},load(){try{const d=JSON.parse(localStorage.getItem(KEY));return d?.version===1?d.state:null}catch{return null}},exists(){return !!localStorage.getItem(KEY)}};

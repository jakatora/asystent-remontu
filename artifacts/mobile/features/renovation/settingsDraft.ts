import type {Panel} from './model';
import {PanelError,parseMoney,type PanelCommand} from './engine';

export type SettingsDraft={
  panelId:string;
  baseRevision:number;
  baseSettings:string;
  name:string;
  budget:string;
  reserve:string;
  projectIds:string[];
};
type ProjectChoice={id:string;name:string;jobName:string;roomName?:string|null};
const snapshot=(p:Panel)=>JSON.stringify({name:p.name,budget:p.budget,reserve:p.reserve,projects:p.projects});

export function settingsDraft(p:Panel):SettingsDraft{
  return {panelId:p.id,baseRevision:p.revision,baseSettings:snapshot(p),name:p.name,
    budget:p.budget===null?'':String(p.budget/100).replace('.',','),
    reserve:String(p.reserve/100).replace('.',','),projectIds:[...p.projectIds]};
}
export function settingsConflict(draft:SettingsDraft,p:Panel):'none'|'other-changes'|'settings-changed'{
  if(draft.panelId!==p.id||draft.baseSettings!==snapshot(p))return 'settings-changed';
  return draft.baseRevision===p.revision?'none':'other-changes';
}
export function continueSettingsDraft(draft:SettingsDraft,p:Panel):SettingsDraft{
  if(settingsConflict(draft,p)==='settings-changed')throw new PanelError('conflict','Ustawienia zmieniły się. Najpierw wczytaj ich aktualną wersję.');
  return {...draft,baseRevision:p.revision};
}
export function settingsCommand(draft:SettingsDraft,p:Panel,availableProjects:ProjectChoice[]):PanelCommand{
  if(settingsConflict(draft,p)!=='none')throw new PanelError('conflict','Remont ma nowsze dane. Sprawdź aktualne ustawienia przed zapisem.');
  const name=draft.name.trim();
  if(!name||name.length>500)throw new Error('Nazwa remontu: wpisz od 1 do 500 znaków.');
  const projects=draft.projectIds.map(id=>{
    const project=availableProjects.find(x=>x.id===id)??p.projects.find(x=>x.id===id);
    if(!project)throw new Error('Jeden z wybranych projektów jest niedostępny. Wczytaj aktualne ustawienia i wybierz projekty ponownie.');
    return {id:project.id,name:project.name,jobName:project.jobName,roomName:project.roomName??null};
  });
  return {type:'settings',name,budget:draft.budget.trim()?parseMoney(draft.budget):null,reserve:parseMoney(draft.reserve),projects};
}

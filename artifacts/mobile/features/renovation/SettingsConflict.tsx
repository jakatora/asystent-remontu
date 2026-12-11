import React from 'react';
import {View,StyleSheet} from 'react-native';
import {Txt} from '@/components/ui/Txt';
import {Button} from '@/components/ui/Button';
import {Colors as C} from '@/constants/colors';
import {formatMoney} from './engine';
import type {Panel} from './model';
import {settingsConflict,type SettingsDraft} from './settingsDraft';

export function SettingsConflict({draft,panel,busy,onLoad,onContinue}:{draft:SettingsDraft;panel:Panel;busy:boolean;onLoad:()=>void;onContinue:()=>void}){
  const conflict=settingsConflict(draft,panel);
  if(conflict==='none')return null;
  return <View style={s.card} accessibilityRole="alert">
    <Txt w="bold" style={s.title}>Remont ma nowsze zmiany</Txt>
    {conflict==='other-changes'?<>
      <Txt style={s.body}>Zmieniono inne pozycje remontu. Nazwa, limit i rezerwa pozostały takie same. Możesz zachować wpisane pola i kontynuować.</Txt>
      <Button label="Zachowaj wpisane ustawienia" disabled={busy} onPress={onContinue}/>
    </>:<>
      <Txt style={s.body}>Zmieniono ustawienia lub przywrócono inną kopię. Twoje wpisane pola pozostają poniżej. Zapis jest wstrzymany, aby nie nadpisać nowszych danych.</Txt>
      <Txt w="semibold" style={s.body}>Aktualnie zapisane: {panel.name}</Txt>
      <Txt style={s.body}>Limit: {panel.budget===null?'nie ustalono':formatMoney(panel.budget)} · rezerwa: {formatMoney(panel.reserve)}</Txt>
      <Txt style={s.body}>Wczytanie aktualnych ustawień zastąpi pola formularza. Wcześniej skopiuj wartości, które chcesz zachować.</Txt>
      <Button label="Wczytaj aktualne ustawienia" disabled={busy} onPress={onLoad}/>
    </>}
  </View>;
}
const s=StyleSheet.create({card:{backgroundColor:C.infoBg,borderRadius:12,padding:16,gap:12,marginBottom:8},title:{fontSize:17,lineHeight:24,color:C.text},body:{fontSize:15,lineHeight:23,color:C.text}});

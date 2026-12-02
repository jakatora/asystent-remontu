import React from 'react';
import {View,TextInput,Pressable,StyleSheet} from 'react-native';
import {Txt} from '@/components/ui/Txt';
import {Colors as C} from '@/constants/colors';
import type {Field} from './forms';

export function PanelField({field:f,value,onChange,disabled=false}:{field:Field;value:any;onChange:(value:any)=>void;disabled?:boolean}){
  const multiple=f.kind==='multi',choice=multiple||f.kind==='select'||f.kind==='boolean';
  return <View style={styles.field}>
    <Txt w="semibold" style={styles.label}>{f.label}{f.required?' *':''}</Txt>
    {f.hint&&<Txt style={styles.hint}>{f.hint}</Txt>}
    {choice?<View style={styles.choices}>{(f.kind==='boolean'?[{value:'true',label:'Tak'},{value:'false',label:'Nie'}]:f.options??[]).map(o=>{
      const active=multiple?(value??[]).includes(o.value):f.kind==='boolean'?String(value)===o.value:String(value??'')===o.value;
      return <Pressable key={o.value} disabled={disabled} accessibilityRole={multiple||f.kind==='boolean'?'checkbox':'radio'} accessibilityState={{checked:active,disabled}} accessibilityLabel={`${f.label}: ${o.label}`} onPress={()=>onChange(multiple?(active?(value??[]).filter((v:string)=>v!==o.value):[...(value??[]),o.value]):f.kind==='boolean'?o.value==='true':o.value)} style={[styles.choice,active&&styles.active,disabled&&{opacity:.6}]}><Txt style={{color:active?C.primaryDark:C.text,fontSize:14}}>{multiple?(active?'✓ ':'+ '):''}{o.label}</Txt></Pressable>;
    })}{!f.options?.length&&multiple&&<Txt style={styles.hint}>Najpierw dodaj pozycje w odpowiedniej części panelu.</Txt>}</View>:<TextInput accessibilityLabel={f.label} testID={`panel-field-${f.key}`} value={String(value??'')} editable={!disabled} secureTextEntry={f.kind==='password'} autoCorrect={f.kind!=='password'&&f.kind!=='email'} onChangeText={onChange} multiline={f.kind==='long'} keyboardType={['money','optionalMoney','number'].includes(f.kind??'')?'decimal-pad':f.kind==='email'?'email-address':'default'} autoCapitalize={(f.kind==='email'||f.kind==='password'||f.key.toLowerCase().includes('url'))?'none':'sentences'} placeholder={f.kind==='date'?'RRRR-MM-DD':f.kind==='time'?'RRRR-MM-DD GG:MM':''} placeholderTextColor={C.textMuted} style={[styles.input,f.kind==='long'&&{minHeight:96,textAlignVertical:'top'}]}/>}
  </View>;
}
export const styles=StyleSheet.create({field:{gap:6,marginBottom:18},label:{fontSize:15,lineHeight:22,color:C.text},hint:{fontSize:13,lineHeight:20,color:C.textSecondary},input:{minHeight:48,paddingHorizontal:12,paddingVertical:12,borderWidth:1,borderColor:'#94A3B8',borderRadius:10,backgroundColor:C.white,fontSize:16,color:C.text},choices:{flexDirection:'row',flexWrap:'wrap',gap:8},choice:{minHeight:44,justifyContent:'center',paddingHorizontal:12,paddingVertical:10,borderWidth:1,borderColor:'#CBD5E1',borderRadius:10,backgroundColor:C.white,maxWidth:'100%'},active:{borderColor:C.primary,backgroundColor:C.primaryBg}});

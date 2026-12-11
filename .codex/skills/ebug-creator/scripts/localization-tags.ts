export type LocalizationEvidence = {
  confirmed:boolean;
  category:'translation'|'untranslated'|'mixed-language'|'locale-format'|'localized-layout';
  locale:string; evidenceRefs:string[];
};
export type LocalizationTitleContext = {source?:string;localization?:LocalizationEvidence};
// Inspect a presence view only; retain original metadata for approval hashes.
function visible(value:unknown):boolean{
  return typeof value==='string' && !!value.replace(/[\p{Default_Ignorable_Code_Point}\p{Cc}\p{Cf}\u2800]/gu,'').trim();
}
function confirmed(context:LocalizationTitleContext):boolean{
  const l=context.localization;
  return context.source!=='rd-pm' && !!l && l.confirmed===true &&
    ['translation','untranslated','mixed-language','locale-format','localized-layout'].includes(l.category) &&
    visible(l.locale) && Array.isArray(l.evidenceRefs) && l.evidenceRefs.length>0 &&
    l.evidenceRefs.every(visible);
}
function tags(title:string):string{return /^.*? - ((?:\[[^\]\r\n]+\])+)/u.exec(title)?.[1]??'';}
export function localizationTitleGaps(title:string,context:LocalizationTitleContext):string[]{
  if(context.source==='rd-pm')return [];
  const opening=tags(title),gaps:string[]=[];
  const count=(opening.match(/\[L10N\]/g)??[]).length,qualified=confirmed(context);
  if(count>1)gaps.push('Use [L10N] at most once in the QA title tags');
  else if(qualified && count!==1)gaps.push('Confirmed localization issue requires [L10N] exactly once in the QA title tags');
  if(qualified && context.localization!.category==='localized-layout' && (opening.match(/\[UI\]/g)??[]).length!==1)gaps.push('Confirmed localized layout issue requires [UI] exactly once alongside [L10N]');
  return gaps;
}
/** New draft preparation only. Retain historical [8 Langs] without conversion. */
export function defaultLocalizationTitle(title:string,context:LocalizationTitleContext):string{
  if(!confirmed(context))return title;
  const opening=tags(title);if(!opening)return title;
  const layout=context.localization!.category==='localized-layout';
  let next=opening.replace(/\[L10N\]/g,'');
  if(layout)next=next.replace(/\[UI\]/g,'')+'[L10N][UI]';
  else if(next.includes('[UI]'))next=next.replace('[UI]','[L10N][UI]');
  else next+='[L10N]';
  return title.replace(' - '+opening,' - '+next);
}

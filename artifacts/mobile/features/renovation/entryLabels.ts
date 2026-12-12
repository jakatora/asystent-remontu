import type {Collection} from './engine';

export const entryLabels:Record<Collection,{add:string;edit:string;empty:string}>={
  expenses:{add:'Dodaj wydatek',edit:'Edytuj wydatek',empty:'Dodaj pierwszy wydatek'},
  tasks:{add:'Dodaj zadanie',edit:'Edytuj zadanie',empty:'Zaplanuj pierwsze zadanie'},
  orders:{add:'Dodaj zamówienie',edit:'Edytuj zamówienie',empty:'Zapisz pierwsze zamówienie'},
  defects:{add:'Zgłoś usterkę',edit:'Edytuj usterkę',empty:'Nie ma zgłoszonych usterek'},
  inspections:{add:'Dodaj odbiór',edit:'Edytuj odbiór',empty:'Zaplanuj pierwszy odbiór prac'},
  stock:{add:'Dodaj materiał',edit:'Edytuj materiał',empty:'Zapisz pozostałe materiały'},
  documents:{add:'Dodaj zdjęcie dokumentu',edit:'Edytuj dokument',empty:'Dodaj pierwszy dokument'},
  scope:{add:'Dodaj pracę do wyceny',edit:'Edytuj pracę do wyceny',empty:'Ustal zakres do wyceny'},
  bids:{add:'Dodaj ofertę',edit:'Edytuj ofertę',empty:'Dodaj pierwszą ofertę wykonawcy'},
  changes:{add:'Dodaj dodatkową pracę',edit:'Edytuj dodatkową pracę',empty:'Nie ma dodatkowych prac'},
  compatibility:{add:'Dodaj układ materiałów',edit:'Edytuj układ materiałów',empty:'Zapisz materiały do sprawdzenia'},
};

import {veniceAside} from './venice-asides.js'
import {encodeVenice} from './venice-password.js'
import {veniceScore} from './venice-sound.js'
import {openChapter} from './chapter-ui.js'
import {Venice,title} from './venice-engine.js'
import {drawVenice} from './venice-view.js'
import {venicePerson} from './venice-people.js'
import {veniceWord,veniceActor} from './venice-items.js'
import {durations,veniceFilm} from './venice-film.js'

const venice={
 aside:veniceAside,score:veniceScore,Engine:Venice,encode:encodeVenice,title,draw:drawVenice,
 actor:veniceActor,portrait:venicePerson,word:veniceWord,durations,film:veniceFilm
}
export function openVenice(saved,playAudio,say,cancel){
 return openChapter(venice,saved,playAudio,say,cancel)
}

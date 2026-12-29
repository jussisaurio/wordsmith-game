import {defineConfig} from 'vite'

// Carry Princeton's complete notice through minification.
export default defineConfig(({mode})=>({
 plugins:mode==='score'?[{
  name:'notation-only',
  transformIndexHtml:{order:'pre',handler(html){
   return html.replace('src="music/peaceful-village.mp3"','data-score="ferry"')
  }}
 }]:[],
 base:'./',
 publicDir:false,
 build:{
  assetsInlineLimit:0,
  rolldownOptions:{
   output:{
    codeSplitting:{groups:[{name:'wordnet',test:/lexicon\/wordnet\.js$/}]},
    comments:{legal:true}
   }
  }
 }
}))

import {defineConfig} from 'vite'

// Carry Princeton's complete notice through minification.
export default defineConfig({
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
})

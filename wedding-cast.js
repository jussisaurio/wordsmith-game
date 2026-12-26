// Roles persist even when the people filling them change.
const changes={mate:{from:'BEAR',to:'PEAR'},groom:{from:'GROOM',to:'BROOM'}}
export const replacement=(role,after)=>after&&Object.hasOwn(changes,role)?changes[role].to:null

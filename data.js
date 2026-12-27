export const types=['Matcha Recipes','Syrup Recipes','Preparation Guides']
export const fields=[
 {date:'Prepared on',brand:'Matcha brand',powder:'Powder name',grams:'Matcha (g)',waterG:'Water (g)',temp:'Temperature (°C)',milk:'Milk type',milkG:'Milk (g)',sweet:'Sweetener',sweetG:'Sweetener or syrup (g)',iceG:'Ice (g)',link:'Homemade syrup',servings:'Servings',style:'Serve',minutes:'Prep time (min)'},
 {date:'Prepared on',ingredients:'Ingredients · one per line, e.g. 100 g sugar',yieldG:'Batch yield (g)',storage:'Storage instructions'},
 {date:'Guide date',ratio:'Recommended ratio (g to g)',temp:'Temperature (°C)',method:'Whisking method'}
]
const latte={type:0,brand:'Ippodo',powder:'Sayaka',grams:2,waterG:50,temp:75,milk:'Oat',milkG:150,servings:1,style:'Iced',minutes:5,rating:5,sweetG:15}
export const samples=[
 {...latte,id:'berry',art:1,name:'Strawberry cloud',favorite:true,link:'jam',steps:'Sift matcha into a warm bowl.\nAdd water and whisk in a W until foamy.\nSpoon strawberry syrup into a glass. Add ice and milk.\nFloat the matcha over the milk.',notes:'A tart first sip. Stir before drinking for a softer finish.'},
 {...latte,id:'classic',art:2,name:'Kyoto oat latte',sweetG:0,steps:'Sift and whisk the matcha with warm water.\nFill a glass with ice and oat milk.\nPour in the tea.'},
 {...latte,id:'honey',art:3,name:'Golden honey matcha',sweet:'Honey',style:'Hot',rating:4,steps:'Whisk sifted matcha with water.\nStir in honey.\nSteam the milk and pour over tea.'},
 {id:'jam',type:1,name:'Strawberry syrup',art:4,ingredients:'150 g strawberries\n100 g sugar\n30 g water',steps:'Dice the berries.\nSimmer everything gently for 12 minutes.\nStrain into a clean jar and cool.',yieldG:210,storage:'Refrigerate promptly and use within 3 days.',rating:5},
 {id:'foam',type:2,name:'A fine, even foam',ratio:'2 g to 60 g',temp:75,method:'Quick W strokes',steps:'Soak the bamboo tines briefly in warm water.\nDry the bowl and sift the powder.\nAdd water. Whisk from the wrist for 20 seconds.\nLift the whisk slowly to smooth the surface.'}
].map(x=>({...x,updated:Date.now(),history:[]}))

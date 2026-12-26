for(const file of ['dog','bird','frog','guard']){
 if(require('fs').existsSync(__dirname+'/'+file+'.cjs'))require('./'+file+'.cjs')
}
require('./paint.cjs').finish()

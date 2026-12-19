import test from 'node:test'
import assert from 'node:assert/strict'
import startup from '../backend/dist/shared/startup.js'

test('Atlas URI handling and credential-safe diagnostics',()=>{
  const {databaseOptions,startupMessage}=startup
  assert.throws(()=>databaseOptions(''),/missing/)
  assert.throws(()=>databaseOptions('mongodb+srv://u:<password>@example.org/'),/placeholders/)
  assert.equal(databaseOptions('mongodb+srv://u:p@example.org/?appName=erp').options.dbName,'haberryerp')
  assert.equal(databaseOptions('mongodb://localhost:27017/test?replicaSet=rs0').options.dbName,undefined)
  for (const code of [18,13,11000,'ENOTFOUND','EADDRINUSE',undefined]){
    assert.doesNotMatch(startupMessage({code,message:'secret'},'startup'),/secret/)
  }
})

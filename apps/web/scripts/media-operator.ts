import assert from 'node:assert/strict';
import {AzureCliCredential} from '@azure/identity';
import {BlobServiceClient} from '@azure/storage-blob';
import {PrismaMssql} from '@prisma/adapter-mssql';
import {PrismaClient} from '../src/generated/prisma/client';
import {sqlRuntimePolicy} from '../src/server/sql-config.mjs';
import {openMediaBlob,uploadImageFile} from '../src/server/storage';
/** Operator process only: reuse CLI credentials, never export application identity or keys. */
export async function createMediaOperator(){
 assert(!process.env.WEBSITE_INSTANCE_ID&&!process.env.WEBSITE_SITE_NAME,'Offline operator only');
 assert(process.argv.includes('--allow-production'),'Explicit production opt-in required');
 const credential=new AzureCliCredential();
 const token=await credential.getToken('https://database.windows.net/.default');
 const db=new PrismaClient({adapter:new PrismaMssql({server:'sql-learntm-prod.database.windows.net',database:'learntm',
   authentication:{type:'azure-active-directory-access-token',options:{token:token.token}},
   connectionTimeout:sqlRuntimePolicy.connectionTimeout,requestTimeout:sqlRuntimePolicy.requestTimeout,
   pool:{...sqlRuntimePolicy.pool},options:{encrypt:true,trustServerCertificate:false}}),log:[]});
 try{
  const permissions=await db.$queryRaw<{canRead:number;canUpdate:number}[]>`SELECT HAS_PERMS_BY_NAME('dbo.media','OBJECT','SELECT') canRead,HAS_PERMS_BY_NAME('dbo.media','OBJECT','UPDATE') canUpdate`;
  assert(permissions[0]?.canRead===1&&permissions[0]?.canUpdate===1,'Existing SQL media access required');
  const container=new BlobServiceClient('https://stlearntmmedia.blob.core.windows.net',credential).getContainerClient('media');
  assert(!(await container.getProperties()).blobPublicAccess,'Media must remain private');
  return {db,storage:{openMediaBlob:(name:string,signal?:AbortSignal)=>openMediaBlob(name,signal,false,container),
   uploadImageFile:(name:string,file:string,type:string,hash:string,bytes:number,_container?:import('@azure/storage-blob').ContainerClient,signal?:AbortSignal)=>uploadImageFile(name,file,type,hash,bytes,container,signal)}};
 }catch(error){await db.$disconnect();throw error;}
}

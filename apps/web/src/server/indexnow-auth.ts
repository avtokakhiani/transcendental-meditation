import {createHmac,timingSafeEqual} from 'node:crypto';
export function indexNowSignature(timestamp:string,secret:string){return createHmac('sha256',secret).update(`learntm-indexnow-v1:${timestamp}`).digest('hex');}
export function verifyIndexNow(timestamp:string|null,signature:string|null,secret:string,now=Date.now()){
 return secret.length>=32&&!!timestamp&&/^\d{13}$/.test(timestamp)&&!!signature&&/^[a-f0-9]{64}$/.test(signature)&&Math.abs(now-Number(timestamp))<=60000&&timingSafeEqual(Buffer.from(signature),Buffer.from(indexNowSignature(timestamp,secret)));
}

import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import * as fs from 'fs';
//import * as path from 'path';
//import { fileURLToPath } from 'url';

//load certs
const caCert = fs.readFileSync('./ca/internal_ca.crt');
const clientKey = fs.readFileSync('./ca/internal_web.key');
const clientCert = fs.readFileSync('./ca/internal_web.crt');

//mtls channel creds
//   rootCerts - CA, verify server
//   privateKey - Client-key
//   certChain - Client-cert
const creds = grpc.credentials.createSsl(caCert, clientKey, clientCert);

//prep path
const protoPath = "/app/proto/webConnec.proto";

//load proto, create client
const proto = protoLoader.loadSync(protoPath, {
    keepCase: true, longs: String, enums: String, defaults: true, oneofs: true,
});

//extract package and service
const { postflowx } = grpc.loadPackageDefinition(proto) as any;
const webGateway = postflowx.webConnec.v1.webGateway;

//client and call
const target = process.env.GRPC_TARGET ?? 'postflowx-server:50051'; //works via hostname in dockerstack
const client = new webGateway(target, creds);  //creds

//ping funktion
export function executePing(dest: string): Promise <"up" | "down"> {
    return new Promise((resolve) => {
        client.ping({ dest: dest}, (err: any, response: any) => {
            resolve(!err && response?.status ? "up" : "down");
        });
    });
}

//client.ping({}, (err: any, response: any) => {
//    if (err) return console.error('gRPC Error:', err);
//    console.log(response.message); // log message
//});   
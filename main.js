'use strict'

import express from 'express'
import https from 'https'
import bodyParser from 'body-parser';
import { hostname } from 'os';

// const baseUrl = 'https://1103.api.green-api.com/waInstance1103497750/getSettings/80933cee36fa491c9bc4261b1cfec76fc03ef714d54a4cb7aa';
const hostName = '1103.api.green-api.com';
const uriPreffix = 'waInstance';
const baseUrl = `https://${hostName}/${uriPreffix}`;

function main() {
    let app = express();
    app.set('view engine', 'ejs');
    app.use(bodyParser.urlencoded({ extended: true }));

    app.get('/', (req, res) => {
        res.render('index', getEjsDTO(null, null));
    })
    app.post('/getSettings', (req, res) => getGreenApiData('/getSettings/', req, res));
    app.post('/getStateInstance', (req, res) => getGreenApiData('/getStateInstance/', req, res));

    app.post('/sendMessage', (req, res) => postGreenApiData('/sendMessage/', makeSendMessagePostData(req.body), req, res));
    app.post('/sendFileByUrl', (req, res) => postGreenApiData('/sendFileByUrl/', makeSendFilePostData(req.body), req, res));

    app.listen(1234, () => {
        console.log('Server is running on http://localhost:1234');
    });
}

function getGreenApiData(uriPath, req, res) {
    let uri = baseUrl + req.body.idInstance + uriPath + req.body.apiTokenInstance;
    https.get(uri, response => {
        let data = [];
        response.on('data', chunk => {
            data.push(chunk);
        });
        response.on('end', () => {
            var dataString = Buffer.concat(data).toString();
            dataString = JSON.stringify(JSON.parse(dataString), null, 4);
            // console.log(dataString);
            res.render('index', getEjsDTO(req.body, dataString));
        });
    });
}

function postGreenApiData(uriPath, postData, req, res) {
    let options = {
        hostname: hostName,
        port: 443,
        path: '/' + uriPreffix + req.body.idInstance + uriPath + req.body.apiTokenInstance,
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        }
    };
    let request = https.request(options, response => {
        let data = [];
        response.on('data', chunk => {
            data.push(chunk);
        });
        response.on('end', () => {
            var dataString = Buffer.concat(data).toString();
            dataString = JSON.stringify(JSON.parse(dataString), null, 4);
            // console.log(dataString);
            res.render('index', getEjsDTO(req.body, dataString));
        });
    });
    request.write(JSON.stringify(postData));
    request.end();
}

function getEjsDTO(requestBody, data) {
    return {
        idInstance: requestBody?.idInstance ?? '',
        apiTokenInstance: requestBody?.apiTokenInstance ?? '',
        data: data ?? '',
        phoneNumberForMessage: requestBody.phoneNumberForMessage,
        phoneNumberForFile: requestBody.phoneNumberForFile,
    };
}

function makeSendMessagePostData(data) {
    return {
        chatId: `${data.phoneNumberForMessage}@c.us`,
        message: data.messageText,
    };
}

function makeSendFilePostData(data) {
    return {
        chatId: `${data.phoneNumberForFile}@c.us`,
        urlFile: data.fileUrl,
        fileName: data.fileUrl.split('/').at(-1),
    };
}

main();
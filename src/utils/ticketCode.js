import {randomUUID} from "node:crypto"
export const generateTicketCode = ()=>{
    return `TCK-${randomUUID().toUpperCase()}`
}
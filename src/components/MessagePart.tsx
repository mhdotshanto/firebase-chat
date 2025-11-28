import type { MessagePart } from "@/type";
import VideoMessage from "./VideoMessage";
import ImageMessage from "./ImageMessage";
import AudioMessage from "./AudioMessage";
import FileMessage from "./FileMessage";
import UrlMessage from "./UrlMessage";

export default function MessagePart({
    messagePart
}:{
    messagePart: MessagePart;
}) {

   if (messagePart.type === 'text') {
    return messagePart.content 
   }

   if (messagePart.type === 'url') {
    return <UrlMessage messagePart={messagePart}/>
   }

   if (messagePart.type === 'image') {
    return <ImageMessage imageMessage={messagePart}/>
   }

   if (messagePart.type === 'video') {
    return <VideoMessage videoMessage={messagePart}/>
   }

   if (messagePart.type === 'audio') {
    return <AudioMessage audioMessage={messagePart}/>
   }

   if (messagePart.type === 'file') {
    return <FileMessage  fileMessage={messagePart}/>
   }
  
}

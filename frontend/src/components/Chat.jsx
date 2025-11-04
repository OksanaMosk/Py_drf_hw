import React, {useEffect, useRef, useState} from 'react';
import {socketService} from "../services/socketService";

const Chat = () => {
    const [room, setRoom] = useState(null);
    const [socketClient, setSocketClient] = useState(null);
    const [messages, setMessages] = useState([]);
    const roomInput = useRef();

    useEffect(() => {
    if (room) {
        socketInit(room).then(client => {
            setSocketClient(client);
        })

    }
    }, [room]);


    const socketInit = async (room) => {
        const {chat} = await socketService()
        const client = await chat(room)

        client.onopen = () => {
            console.log('chat socket connected');
        }
        client.onmessage = ({data}) => {
            const {message, user} = JSON.parse(data.toString());
            setMessages(prevMessages => [...prevMessages, {user, message}]);
        }
        return client
    }

    const roomHandler= (room) => {
        setRoom(roomInput.current.value);
    }

    const handleEnterKey = (event) => {
        if (event.key === 'Enter') {
            socketClient.send(JSON.stringify({
                data:event.target.value,
                action:'send_message',
                request_id:new Date().getTime(),
            }));
            event.target.value = '';
        }
    }

    return (
        <div>
            {!room ?
                <div>
                    <input type='text' ref={roomInput}/>
                    <button onClick={roomHandler}>Go to Room</button>
                </div>
                :
                <div>
                    {messages.map(msg => <div>{msg.user}: {msg.message}</div>)}
                    <input type='text' onKeyDown={handleEnterKey}/>
                </div>
            }

        </div>
    );
};

export default Chat;
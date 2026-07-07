import { useState, ChangeEvent, FormEvent } from 'react';
import { useSession } from 'next-auth/react';

import Head from 'next/head';
import { GetServerSideProps } from 'next';
import styles from './styles.module.css';
import { db } from '../../services/firebaseConnection';
import { getDoc, doc, collection, addDoc } from 'firebase/firestore';
import { TextArea } from '../components/textArea'

interface TaskProps {
    item: {
        id: string;
        task: string;
        public: boolean;
        created: string;
        user: string;
        taskId: string;
    };
}

export default function Task({ item }: TaskProps) {  
    const { data: session } = useSession();

    const [input, setInput] = useState('');

    async function handleComment(event: FormEvent) {
        event.preventDefault();

        if (input.trim() === '') {
            alert('Digite um comentário antes de enviar.');
            return;
        }

        if (!session?.user?.email) {
            alert('Faça login para comentar.');
            return;
        }

        try {
            await addDoc(collection(db, 'comments'), {
                comment: input,
                created: new Date(),
                user: session.user.email,
                name: session.user.name ?? session.user.email,
                taskId: item.id,
            });

            setInput('');
            alert('Comentário adicionado com sucesso!');
        } catch (error) {
            console.log(error);
            alert('Erro ao adicionar comentário!');
        }
    }
    return (
        <div className={styles.container}>
            <Head>
                <title> Detalhes da Task</title>
            </Head>

            <main className={styles.main}>
                <h1>Detalhes da Task</h1>
                <article className={styles.task}>
                    <p>{item.task}</p>
                </article>                
            </main>

             <section className={styles.commentsContainer}>
                <h2> Deixar Comentários</h2> 

                <form onSubmit={handleComment}>
                    <TextArea                     
                    value={input}
                    onChange={(e: ChangeEvent<HTMLTextAreaElement>) => setInput(e.target.value)}
                    placeholder='Digite seu comentário...' />
                    <button
                    disabled={!session?.user}
                    className={styles.button}>Enviar Comentário</button>
                </form>
             </section>
        </div>
    );
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
    const  id  = params?.id as string;
    const docRef = doc(db, 'tasks', id);
    const snapshop = await getDoc(docRef);

    if (snapshop.data() === undefined) {
        return {
            redirect: {
                destination: '/',
                permanent: false,
            },
        }
    }

    if(!snapshop.data()?.public) {
        return {
            redirect: {
                destination: '/',
                permanent: false,
            },
        }
    }

    const miliseconds = snapshop.data()?.created?.seconds * 1000;

    const task = {
        id,
        task: snapshop.data()?.task,
        public: snapshop.data()?.public,
        created: new Date(miliseconds).toLocaleDateString('pt-BR'),
        user: snapshop.data()?.user, 
        taskId: snapshop.id,
    };
    console.log(task);


    return {
        props: {
           item: task,
        },
    };
}
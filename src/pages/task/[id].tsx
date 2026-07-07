import { useState, ChangeEvent, FormEvent } from 'react';
import { useSession } from 'next-auth/react';

import Head from 'next/head';
import { GetServerSideProps } from 'next';
import styles from './styles.module.css';
import { db } from '../../services/firebaseConnection';
import { getDoc, doc, collection, addDoc, getDocs, query, where, deleteDoc } from 'firebase/firestore';
import { TextArea } from '../components/textArea'
import { FaTrash } from 'react-icons/fa';

interface TaskProps {
    item: {
        id: string;
        task: string;
        public: boolean;
        created: string;
        user: string;
        taskId: string;
    };
    allComments: CommentProps[];
}

interface CommentProps {
    id: string;
    comment: string;
    user: string;
    name: string;
    created: string;
    taskId: string;
}



export default function Task({ item, allComments }: TaskProps) {
    const { data: session } = useSession();
    const [comments, setComments] = useState<CommentProps[]>(allComments || []);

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
            const docRef = await addDoc(collection(db, 'comments'), {
                comment: input,
                created: new Date(),
                user: session.user.email,
                name: session.user.name ?? session.user.email,
                taskId: item.id,
            });

            const data: CommentProps = {
                id: docRef.id,
                comment: input,
                created: new Date().toLocaleDateString('pt-BR'),
                user: session.user.email,
                name: session.user.name ?? session.user.email,
                taskId: item.id,
            };

            setComments((oldItems) => [...oldItems, data]);

            setInput('');
            alert('Comentário adicionado com sucesso!');
        } catch (error) {
            console.log(error);
            alert('Erro ao adicionar comentário!');
        }
    }

  async function handleDeleteComment(id: string) {  //função para deletar o comentario
    
    try{
        const docRef = doc(db, 'comments', id); //referencia do comentario a ser deletado
        await deleteDoc(docRef); //deleta o comentario
        setComments((oldItems) => oldItems.filter((item) => item.id !== id)); //remove o comentario da lista de comentarios     
        alert('Comentário deletado com sucesso!');
    } catch (error) {
        console.log(error);
        alert('Erro ao deletar comentário!');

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

            <section className={styles.commentsContainer}>
                <h2>Todos os Comentários</h2>
                {comments.length === 0 && (
                    <span>Nenhum comentário encontrado</span>
                )}

                {comments.map((item) => (
                    <article key={item.id} className={styles.comment}>
                        <div className={styles.headComment}>
                            <label className={styles.commentLabel}>{item.name}</label>
                            {item.user === session?.user?.email && (
                                <button className={styles.buttonTrash} onClick={() => handleDeleteComment(item.id)}> 
                                    <FaTrash size={18} color="#ea3140" />
                                </button>
                            )}
                        </div>
                        <p>{item.comment}</p>
                    </article>
                ))}
            </section>
        </div>
    );
}

export const getServerSideProps: GetServerSideProps = async ({ params }) => {
    const id = params?.id as string;
    const docRef = doc(db, 'tasks', id);

    const q = query(collection(db, 'comments'), where('taskId', '==', id));
    const snapshopComents = await getDocs(q)

    const allComments: CommentProps[] = [];
    snapshopComents.docs.forEach((doc) => {
        const commentCreated = doc.data().created;
        const commentMilliseconds = commentCreated?.seconds * 1000;

        allComments.push({
            id: doc.id,
            comment: doc.data().comment,
            user: doc.data().user,
            name: doc.data().name,
            created: commentMilliseconds
                ? new Date(commentMilliseconds).toLocaleDateString('pt-BR')
                : '',
            taskId: doc.data().taskId,
        })
    })

    console.log(allComments);

    const snapshop = await getDoc(docRef);

    if (snapshop.data() === undefined) {
        return {
            redirect: {
                destination: '/',
                permanent: false,
            },
        }
    }

    if (!snapshop.data()?.public) {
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
            allComments: allComments,
        },
    };
}
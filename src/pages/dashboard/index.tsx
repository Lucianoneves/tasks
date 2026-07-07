
import { GetServerSideProps } from 'next';
import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import Head from 'next/head'
import styles from './styles.module.css'
import { getSession } from "next-auth/react";

import { FiShare2 } from 'react-icons/fi';  
import { TextArea } from '../components/textArea'
import {FaTrash} from 'react-icons/fa'; 


import { db } from '../../services/firebaseConnection'; 


import { collection, addDoc,where,orderBy,onSnapshot,query,Timestamp,doc,deleteDoc

 } from 'firebase/firestore';

 import Link  from 'next/link';


interface HomeProps { // Interface para o props do componente Dashboard
    user: {
        email: string;
    }
}

interface TaskProps {
    id: string;
    task: string;
    created: Timestamp;
    user: string;
    public: boolean;
}





export default function Dashboard({user}: HomeProps) {  // Desestruturação do props do componente Dashboard
    const [input, setInput] = useState(''); 
    const [publicTask, setPublicTask] = useState(false); 
    const [tasks, setTasks] = useState<TaskProps[]>([]);


    useEffect(() => { 
        async function loadTasks() {

            const taefasRef = collection(db, 'tasks');  
            const q =query( 
                taefasRef,
                orderBy('created', 'desc'),  
                where('user', '==', user?.email),
            ) 

            onSnapshot(q, (snapshot) => {             
                const lista = [] as  TaskProps[];

                snapshot.forEach((doc) => {
                    lista.push({
                        id: doc.id,
                        task: doc.data().task,
                        created: doc.data().created,
                        user: doc.data().user,
                        public: doc.data().public,
                    });
                });

                setTasks(lista);
            }, (error) => {
                console.log('Erro ao carregar tarefas: ', error);
            }) 

        } 
        loadTasks();    
    }, [user?.email]);


    function handleChangePublic(e:ChangeEvent<HTMLInputElement>) { // Função para mudar o estado da tarefa pública
        console.log(publicTask);
        setPublicTask(e.target.checked);
    }

    async function handleRegisterTask(e: FormEvent) {
        e.preventDefault();

        if (input === '') return;

        try {
            await addDoc(collection(db, 'tasks'), {
                task: input,
                created: new Date(),
                user: user.email,
                public: publicTask,
            });
            Toastify.success('Tarefa registrada com sucesso');

            setInput(''); // Limpa o input
            setPublicTask(false); // Limpa o estado da tarefa pública
        } catch (error) {
            console.log(error);
        }
    }

     async function handleShareTask(id: string) { 
       await navigator.clipboard.writeText(
        `${process.env.NEXT_PUBLIC_URL}/task/${id}`
    );
    alert('Link da tarefa copiado para a área de transferência');
    }


     async function handleDeleteTask(id: string) { 
        const docRef = doc(db, 'tasks', id);
        await deleteDoc(docRef);
        alert('Tarefa deletada com sucesso');
    }

    return (
        <div className={styles.container}>
            <Head>
                <title>Meu  Painel de Tarefas</title>


            </Head>
          <main className={styles.main}> 
            <section className={styles.content}>
            <div className={styles.contentForm}>
            <h1 className={styles.title}>Meus Tarefas</h1>


            <form onSubmit={handleRegisterTask}>
                <TextArea
                placeholder="Digite sua tarefa..."
                value={input}
                onChange={(e: ChangeEvent<HTMLTextAreaElement>) =>
                  setInput(e.target.value)
                 }
                 />

                <div className={styles.checkboxArea}>
                    <input type="checkbox" className={styles.checkbox}
                     checked={publicTask}
                     onChange={handleChangePublic}
                      />

                    <label>Deixar tarefa publica</label> 
                </div>

                <button className={styles.button} type="submit">
                    Registrar   
                </button>   
            </form>
            </div>
            </section>

            <section className={styles.taskContainer}>
            <h1>Minhas Tarefas</h1> 
            
            {tasks.map((item) => (
                <article key={item.id} className={styles.task}>
                  {item.public && (
                      <div className={styles.tagContainer}>
                      <label className={styles.tag}>Publico</label> 
                      <button className={styles.shareButton}onClick={() => handleShareTask(item.id)}>
                        <FiShare2 size={22} color="#3183ff" />
                      </button>
                  </div>
                  )}
                    <div className={styles.taskContent}>

                        {item.public ? (
                            <Link href={`/task/${item.id}`}>
                            <p>{item.task}</p>
                            </Link>
                        ) : (
                            <p>{item.task}</p>
                           
                        )}
                  
                        <button className={styles.trashButton} onClick={() => handleDeleteTask(item.id)}>
                            <FaTrash size={24} color="#ea3140" />
                        </button>
                    </div>
                </article>
            ))}
           

            </section>
            </main>
        </div>
    );
}

export const getServerSideProps: GetServerSideProps = async ({ req }) => { // Protege a página com autenticação
    const session = await getSession({ req }); // Obtém a sessão do usuário

    if (!session?.user) { // Se o usuário não estiver autenticado, redireciona para a página de login
        return {
            redirect: {
                destination: "/",
                permanent: false,
            },
        };
    }
    return {
        props: {
           user:{
            email: session?.user?.email,

           }, 
        },
    };
}

import { GetStaticProps } from 'next'

import Head from "next/head";
import styles from "../../styles/home.module.css";
import Image from "next/image";
import heroImg from "../../public/asssets/hero (1).png";

import { collection, getDocs } from 'firebase/firestore';

import { db } from '../services/firebaseConnection';

interface HomeProps { //HomeProps é o tipo das props que o componente Home recebe
  posts: number;
  comments: number;
}


export default function Home({ posts, comments }: HomeProps) { //HomeProps é o tipo das props que o componente Home recebe
  return (
    <div className={styles.container}>
      <Head>
        <title>Tarefas+ | Organize suas tarefas de forma fácil</title>
      </Head>

      <main className={styles.main}>
        <div className={styles.logoContent}>
          <Image
            className={styles.hero}
            alt="Logo Tarefas+"
            src={heroImg}
            priority

          />
        </div>
        <h1 className={styles.title}> Sistema feito para você organizar <br />
          seus estudos e tarefas
        </h1>

        <div className={styles.infoContent}>
          <section className={styles.box}>
            <span> {posts} posts</span>
          </section>
          <section className={styles.box}>
            <span> {comments} tarefas</span>
          </section>

        </div>





      </main>



    </div>
  );
}

export const getStaticProps: GetStaticProps = async () => { //getStaticProps é uma função que retorna as props para o componente Home

  // Buscar do banco de dados as tasks 
  const commentRef = collection(db, 'comments');
  const postRef = collection(db, 'tasks');

  const commentSnapshot = await getDocs(commentRef);
  const postSnapshot = await getDocs(postRef);

  return {
    props: {
      posts: postSnapshot.size || 0,
      comments: commentSnapshot.size || 0,

    },
    revalidate: 60, // 1 minuto - tempo em segundos para revalidar a página
  };
};

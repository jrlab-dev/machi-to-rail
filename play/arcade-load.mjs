export const again=(t,r)=>{let o=0;return()=>(o?import(`./${r}.mjs?r=${o}`):t()).catch(t=>{throw o++,t})};

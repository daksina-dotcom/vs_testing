import { useDataStore } from "@/stores/data";

export const authguard=(async(to)=>{
    const userStore = useDataStore()
    const isAuthenticated = userStore.isAuthenticated
    console.log("Is Authenticated????",isAuthenticated)

    if (!userStore.user && userStore.loading === false) {
        await userStore.initializeAuth() 
    }

    if(!isAuthenticated && to.meta.requiresAuth){
       return {
        name:'login',
       }
    }
    else if((to.name==='login' ||to.name==='signup') && isAuthenticated){
        return {
        name:'events'
        }
    }
    else{
        return true
    }
})
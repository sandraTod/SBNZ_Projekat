import { jwtDecode} from 'jwt-decode';
export class LoggedUtils{

    static getDecoded(){
        
        var decoded = jwtDecode(JSON.parse(String(localStorage.getItem("loggedUser"))).token);
        return decoded;

    }

    static getToken(){
        if(this.isEmpty())
            return null;    
        return JSON.parse(String(localStorage.getItem("loggedUser"))).token;
    }

    static isEmpty(){
        return localStorage.getItem("loggedUser") === null;
    }

    static getRole(){
        try {
            if (LoggedUtils.getToken() == null) return undefined;
            const user: any = LoggedUtils.getDecoded();
            if (typeof user.exp !== 'number' || user.exp * 1000 <= Date.now()) return undefined;
            const role = user.role?.authority;
            return role === 'USER' || role === 'SYSTEM_ADMIN' ? role : undefined;
        } catch {
            return undefined;
        }
    }


    static getUsername(){
        if(LoggedUtils.getToken()!= null){
            let userUsername: any = LoggedUtils.getDecoded();
            var username = userUsername.sub
        }  
        return username;  
    }
    
}

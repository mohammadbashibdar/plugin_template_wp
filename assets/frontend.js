(function(){
    document.addEventListener('DOMContentLoaded', function(){
        if (!window.Vue) return;
        const { createApp, defineComponent, h, ref, onMounted, nextTick } = Vue;
    
        const stepsData = window.PWC_FRONT_DATA?.steps || [];
    
        // --------------------------------------------------------
        // USER LIST MINI-APP
        // --------------------------------------------------------
        function mountUserList() {
            const root = document.querySelector("#pwc-user-list:not([data-mounted])");
            if (!root) return;
    
            root.setAttribute("data-mounted", "1");
    
            const UserListApp = {
                setup() {
                    const users = ref([
                        { name: "Alex", subtitle: "See you soon bro!", avatar: "https://i.pravatar.cc/100?img=1", badge: 3 },
                        { name: "Yuki", subtitle: "Sent a picture", avatar: "https://i.pravatar.cc/100?img=2", badge: 1 },
                        { name: "Satoru", subtitle: "How are you today?", avatar: "https://i.pravatar.cc/100?img=3", badge: 0 },
                        { name: "Alex", subtitle: "See you soon bro!", avatar: "https://i.pravatar.cc/100?img=1", badge: 3 },
                        { name: "Yuki", subtitle: "Sent a picture", avatar: "https://i.pravatar.cc/100?img=2", badge: 1 },
                        { name: "Satoru", subtitle: "How are you today?", avatar: "https://i.pravatar.cc/100?img=3", badge: 0 },
                        { name: "Alex", subtitle: "See you soon bro!", avatar: "https://i.pravatar.cc/100?img=1", badge: 3 },
                        // { name: "Yuki", subtitle: "Sent a picture", avatar: "https://i.pravatar.cc/100?img=2", badge: 1 },
                        // { name: "Satoru", subtitle: "How are you today?", avatar: "https://i.pravatar.cc/100?img=3", badge: 0 },
                        // { name: "Alex", subtitle: "See you soon bro!", avatar: "https://i.pravatar.cc/100?img=1", badge: 3 },
                        // { name: "Yuki", subtitle: "Sent a picture", avatar: "https://i.pravatar.cc/100?img=2", badge: 1 },
                        // { name: "Satoru", subtitle: "How are you today?", avatar: "https://i.pravatar.cc/100?img=3", badge: 0 }
                    ]);
    
                    const showDialog = ref(false);
                    const newUser = ref({ name:"", subtitle:"" });
    
                    function saveUser() {
                        users.value.push({
                            name: newUser.value.name,
                            subtitle: newUser.value.subtitle,
                            avatar: "https://i.pravatar.cc/100?u=" + Date.now(),
                            badge: 1
                        });
    
                        newUser.value = { name:"", subtitle:"" };
                        showDialog.value = false;
                    }
    
                    return { users, showDialog, newUser, saveUser };
                },
    
                render() {
                    return h("div", {}, [
    
                        // LIST
                        h("div", {}, 
                            this.users.map(u =>
                                h("div", { style:"display:flex;align-items:center;margin-bottom:12px;" }, [
                                    h("img", { src: u.avatar, style:"width:40px;height:40px;border-radius:50%;margin-right:12px;" }),
                                    h("div", {}, [
                                        h("div", { style:"font-weight:600;" }, u.name),
                                        h("div", { style:"font-size:13px;color:#777;" }, u.subtitle),
                                    ]),
                                    u.badge > 0
                                        ? h("div", { style:"margin-left:auto;background:#7b5cff;color:#fff;border-radius:12px;padding:2px 7px;font-size:12px;" }, u.badge)
                                        : null
                                ])
                            )
                        ),
    
                        // Button
                        h("button", {
                            onClick: () => this.showDialog = true,
                            style:"margin-top:12px;padding:10px 14px;border-radius:10px;background:#7b5cff;color:white;border:none;font-weight:600;"
                        }, "+ Add User"),
    
                        // DIALOG
                        this.showDialog ? h("div", {
                            style:"position:fixed;top:0;left:0;width:100%;height:100%;background:#0005;display:flex;align-items:center;justify-content:center;"
                        }, [
                            h("div", { style:"background:white;padding:20px;border-radius:10px;width:300px;" }, [
                                h("h3", { style:"margin-top:0;" }, "Add User"),
    
                                h("input", {
                                    placeholder:"Name",
                                    value: this.newUser.name,
                                    onInput: e => this.newUser.name = e.target.value,
                                    style:"width:100%;margin-bottom:10px;padding:8px;"
                                }),
    
                                h("input", {
                                    placeholder:"Subtitle",
                                    value: this.newUser.subtitle,
                                    onInput: e => this.newUser.subtitle = e.target.value,
                                    style:"width:100%;margin-bottom:10px;padding:8px;"
                                }),
    
                                h("button", {
                                    onClick: this.saveUser,
                                    style:"padding:8px 12px;background:#7b5cff;color:white;border:none;border-radius:8px;margin-right:8px;"
                                }, "Save"),
    
                                h("button", {
                                    onClick: () => this.showDialog = false,
                                    style:"padding:8px 12px;border-radius:8px;border:1px solid #ccc;"
                                }, "Cancel")
                            ])
                        ]) : null
                    ]);
                }
            };
    
            createApp(UserListApp).mount(root);
        }
    
        // --------------------------------------------------------
        // MAIN WIZARD
        // --------------------------------------------------------
        createApp({
            data(){
                return {
                    steps: stepsData,
                    index: 0
                };
            },
            computed: {
                step(){ return this.steps[this.index] || null; },
                isFirst(){ return this.index === 0; },
                isLast(){ return this.index === this.steps.length - 1; }
            },
            methods: {
                next(){
                    if (!this.isLast) this.index++;
                    nextTick(() => mountUserList());
                },
                back(){
                    if (!this.isFirst) this.index--;
                    nextTick(() => mountUserList());
                },
                skip(){
                    this.index = this.steps.length - 1;
                    nextTick(() => mountUserList());
                }
            },
            mounted(){
                nextTick(() => mountUserList());
            },
            render(){
                const comp = defineComponent({
                    props: ['step'],
                    template: this.step.template || `
                        <div class="pwc-step">
                            <h3>{{ step.title }}</h3>
                            <p>{{ step.content }}</p>
                        </div>
                    `
                });
    
                return h("div", { class: "pwc-screen" }, [
                    h('div',{class:'pwc-dots'}, this.steps.map((s,i)=> 
                        h('span',{class: i===this.index? 'pwc-dot active':'pwc-dot'})
                    )),
                    h(comp, { step: this.step, onNext: this.next, onBack: this.back }),
                ]);
            }
        }).mount("#pwc-frontend-root");
    });
    })();
    
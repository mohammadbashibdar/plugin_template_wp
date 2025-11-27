(function(){
const { createApp, ref } = Vue;

function uid(prefix='id'){ return prefix + Math.random().toString(36).substr(2,9); }
function blankStep(){
    return {
        id: uid('s_'),
        title: 'New Step',
        content: '',
        template: '<div style="padding:20px"><h2>{{ step.title }}</h2><p>{{ step.content }}</p><div><button @click="$emit(\'next\')">Next</button></div></div>'
    };
}

const initial = Array.isArray(window.PWC_ADMIN_DATA) ? window.PWC_ADMIN_DATA : [];

const app = createApp({
    setup(){
        const steps = ref(initial.length? initial : [blankStep()]);
        const currentIndex = ref(0);

        function addStep(){
            steps.value.push(blankStep());
            currentIndex.value = steps.value.length -1;
        }
        function select(i){
            currentIndex.value = i;
        }
        async function save(){
            try{
                await wp.apiFetch({ path: '/pwc/v1/save', method: 'POST', data: { steps: steps.value } });
                alert('Saved');
            }catch(e){ console.error(e); alert('Save failed'); }
        }
        return { steps, currentIndex, addStep, select, save };
    },
    template: `
    <div style="display:flex; gap:20px;">
        <div style="width:300px; border-right:1px solid #eee; padding-right:12px;">
            <h3>Steps</h3>
            <ul style="list-style:none; padding:0;">
                <li v-for="(s,i) in steps" :key="s.id" @click="select(i)" :style="{padding:'8px', cursor:'pointer', background: currentIndex===i ? '#f0f8ff' : 'transparent', borderRadius:'6px'}">
                    {{ i+1 }}. {{ s.title }}
                </li>
            </ul>
            <button class="button" @click="addStep">+ Add Step</button>
            <div style="margin-top:12px">
                <button class="button button-primary" @click="save">Save Wizard</button>
            </div>
        </div>
        <div style="flex:1">
            <div v-if="steps[currentIndex]">
                <h3>Editing: {{ steps[currentIndex].title }}</h3>
                <label>Title</label>
                <input v-model="steps[currentIndex].title" class="regular-text" />
                <br/><br/>
                <label>Content</label>
                <input v-model="steps[currentIndex].content" class="regular-text" />
                <br/><br/>
                <label>Template (Vue template string)</label>
                <textarea v-model="steps[currentIndex].template" style="width:100%;height:260px;font-family:monospace"></textarea>
                <p><small>Use <code>step</code> to access step data. Emit events with <code>$emit('next')</code> to navigate.</small></p>
            </div>
            <div v-else><em>Select a step</em></div>
        </div>
    </div>
    `
});
app.mount('#pwc-admin-root');
})();
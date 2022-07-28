<template>

    <div>
        <div class="crumbs">
            <el-breadcrumb separator="/">
                <el-breadcrumb-item>
                    <i class="el-icon-lx-cascades">生产任务</i>
                </el-breadcrumb-item>
            </el-breadcrumb>
        </div>
        <div class="container">
            <div class="handle-box">

                <el-date-picker v-model="query.produceDate" placeholder="生产日期" type="month" class="handle-input mr10" ></el-date-picker>

                <el-select v-model="query.productLine" value-key="id" class="handle-input mr10" >
                    <el-option
                            v-for="item in productLine"
                            :key="item.id"
                            :label="item.lineName"
                            :value="item">
                    </el-option>
                </el-select>

                <el-button type="primary" icon="el-icon-search" @click="handleSearch">搜索</el-button>
                <!--        增加记录        -->

                <el-button type="primary" icon="el-icon-zoom-in" @click="handleAdd">添加</el-button>
                <el-button icon="el-icon-download" @click="exportExcel">导出</el-button>
                <el-button type="danger" icon="el-icon-delete" class="handle-del mr10" @click="delAllSelection">批量删除</el-button>
                <el-button icon="el-icon-upload" @click="handleImport">导入</el-button>
            </div>
            <el-table
                    :data="tableData"
                    border
                    class="table"
                    id="out-table"
                    ref="multipleTable"
                    header-cell-class-name="table-header"
                    @selection-change="handleSelectionChange"
            >
                <el-table-column type="selection" width="55" align="center"></el-table-column>

                <el-table-column type="index" width="55" align="center" label="序号"></el-table-column>
                <el-table-column prop="produceDate" align="center" label="生产日期" ></el-table-column>
                <el-table-column prop="productLine.lineName" align="center" label="产线" ></el-table-column>

                <el-table-column
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel"
                        align="center">
                    <template slot-scope="scope">
                        <span>{{scope.row.productsNum[item.productModel]}}</span>
                    </template>
                </el-table-column>


                <el-table-column label="操作"  align="center">
                    <template slot-scope="scope">
                        <el-button
                                type="text"
                                icon="el-icon-edit"
                                @click="handleEdit(scope.$index, scope.row)"
                        >编辑</el-button>
                        <el-button
                                type="text"
                                icon="el-icon-delete"
                                class="red"
                                @click="handleDelete(scope.row)"
                        >删除</el-button>
                    </template>
                </el-table-column>

            </el-table>
            <div class="pagination">
                <el-pagination
                        background
                        layout="total, prev, pager, next"
                        :current-page="query.pageIndex"
                        :page-size="query.pageSize"
                        :total="pageTotal"
                        @current-change="handlePageChange"
                        align="center"
                ></el-pagination>
            </div>
        </div>

        <!-- 编辑弹出框 -->
        <el-dialog title="编辑" :visible.sync="editVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item label="生产日期" prop="produceDate" >
                    <el-input v-model="form.produceDate" class="handle-input mr10" :disabled="true"></el-input>
                </el-form-item>

                <el-form-item label="产线" prop="productLine" >
                    <el-input v-model="form.productLine.lineName" class="handle-input mr10" :disabled="true"></el-input>
                </el-form-item>

                <el-form-item
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel">
                    <el-input v-model="form.productsNum[item.productModel]" class="handle-select mr10" ></el-input>
                </el-form-item>

            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="editVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveEdit">确 定</el-button>
            </span>
        </el-dialog>
        <!-- 添加弹出框 -->
        <el-dialog title="添加" :visible.sync="addVisible" width="30%">
            <el-form ref="form" :model="form" :rules="rules" label-width="95px">
                <el-form-item label="生产日期" prop="produceDate" >
                    <el-date-picker
                            v-model="form.produceDate"
                            type="date"
                            placeholder="选择日期"
                            class="handle-input mr10">
                    </el-date-picker>
                </el-form-item>

                <el-form-item label="产线" prop="productLine" >
                    <el-select v-model="form.productLine" value-key="id" class="handle-input mr10" >
                        <el-option
                                v-for="item in productLine"
                                :key="item.id"
                                :label="item.lineName"
                                :value="item">
                        </el-option>
                    </el-select>
                </el-form-item>
                <el-form-item
                        v-for="(item, index) in productList"
                        :key="index"
                        :label="item.productModel">
                    <el-input v-model="form.productsNum[item.productModel]" class="handle-select mr10" ></el-input>
                </el-form-item>

            </el-form>
            <span slot="footer" class="dialog-footer">
                <el-button @click="addVisible = false">取 消</el-button>
                <el-button type="primary" @click="saveAdd">确 定</el-button>
            </span>
        </el-dialog>

        <!--导入生产计划-->
        <el-dialog title="导入生产计划" :visible.sync="importVisible" width="30%">

            <el-form label-width="95px">

                <el-form-item label="计划时间">
                    <el-date-picker
                            v-model="query.produceDate"
                            type="month"
                            placeholder="选择日期">
                    </el-date-picker>
                </el-form-item>

            </el-form>
            <el-upload
                    class="upload-demo"
                    accept=".xlsx"
                    ref="upload"
                    action="/api/plan/updatePlan"
                    :file-list="fileList"
                    :headers="myHeaders"
                    :on-exceed="handleExceed"
                    :on-success="handleSuccess"
                    :on-error="handleError"
                    :limit="1"
                    :data="{produceDate:query.produceDate}"
                    :auto-upload="false">
                <i class="el-icon-upload"></i>
                <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
            </el-upload>

            <div  class="el-upload__tip" style="margin-bottom: -40px">只能上传xlsx文件,且原有生产计划将被修改</div>
            <span slot="footer" class="dialog-footer">
                <el-button @click="importVisible = false">取 消</el-button>
                <el-button style="margin-left: 10px;" size="small" type="success" @click="submitUpload">上传到服务器</el-button>
            </span>
        </el-dialog>

    </div>
</template>

<script>
    import FileSaver from 'file-saver'
    import XLSX from 'xlsx'
    export default {
        name: "productionPlan",
        data() {
            return {
                query: {
                    productLine:{},
                    produceDate:'',
                    pageIndex: 1,
                    pageSize: 10
                },
                myHeaders: {Authorization: sessionStorage.getItem("token")},
                fileList:{},
                productLine:[],
                productList:[],
                tableData: [],
                multipleSelection: [],
                addVisible: false,
                editVisible: false,
                importVisible: false,
                pageTotal: 0,
                flag:0,
                form: {
                    productLine:"",
                    productsNum:{}
                },
                idx: -1,

                rules: {
                    produceDate: [{ required: true, message: '请输生产日期', trigger: 'blur' }],
                    productLine: [{ required: true, message: '选择产线', trigger: 'blur' }],
                },

            };

        },
        created() {

            this.getProduct();
            this.getData();
            this.getProductLine();

        },
        methods: {

            //查询产线下拉列表
            getProductLine(){
                this.$axios.get('/api/productLine/selectAll').then(res =>{
                    if (res.data.code!=='200') {
                        this.$message.error(res.data.message);
                    }else {
                        this.productLine = res.data.data;
                        this.form.productLine=res.data.data[0];
                    }

                })
            },

            //获取产品
            getProduct(){
                this.$axios.get('/api/product/selectAll').then((res) => {
                    if (res.data.code!=="200"){
                        this.$message.error(res.data.message);
                    } else {
                        this.productList=res.data.data;
                    }
                })
            },
            //批量删除
            delAllSelection(){
                const length = this.multipleSelection.length;
                if (length===0){
                    this.$message.warning("请选择要删除的产品");
                }else {

                    this.$confirm('确定要删除吗？', '提示', {
                        type: 'warning'
                    })
                        .then(() => {
                            for (let i = 0; i < length; i++) {

                                this.$axios.post('/api/plan/deletePlan', this.multipleSelection[i]).then((res) => {
                                    if (res.data.code !== "200") {
                                        this.flag = 2;
                                    }
                                });
                                this.flag = 1;
                            }

                            if (this.flag === 1) {
                                this.$message.success("删除成功");
                            } else {
                                this.$message.error("删除失败");
                            }

                        })
                        .catch(() => {
                            this.$message.error("删除失败");
                        }).finally(()=>{
                            this.getData();
                        });
                }
            },

            handleSelectionChange(val) {
                this.multipleSelection = val;
            },

            //获取数据
            getData() {
                this.$axios.get('/api/plan/selectAll').then(res =>{
                    if (res.data.code!=='200') {
                        this.$message.error(res.data.message);

                    }else {
                        this.pageSplit(res.data.data);
                    }

                });
            },
            // 编辑操作
            handleEdit(index, row) {

                this.idx = index;
                this.form = row;
                this.editVisible = true;
                console.log(this.form);
            },
            // 删除操作
            handleDelete(row) {
                // 二次确认删除
                this.$confirm('确定要删除吗？', '提示', {
                    type: 'warning'
                })
                    .then(() => {

                        this.$axios.post('/api/plan/deletePlan',row).then(res=>{
                            if(res.data.code==="200"){
                                this.$message.success(res.data.message);
                                this.getData();
                            }else {
                                this.$message.error(res.data.message);
                            }

                        })
                    })
                    .catch(() => {
                        this.$message.error("删除失败");
                    });
            },
            // 保存编辑
            saveEdit() {
                console.log(this.form);

                this.editVisible = false;
                this.$axios.post('/api/plan/editPlan',this.form).then(res=>{
                    if(res.data.code==="200"){
                        this.$message.success(res.data.message);

                    }else {
                        this.$message.error(res.data.message);
                    }

                }).catch(
                    error=>{
                        this.$message.error("修改失败");
                    }
                ).finally(()=>{
                    this.getData();
                });

            },
            //返回成功的钩子
            handleSuccess(response, file, fileList){

                this.$message.success("导入成功");
                this.$refs.upload.clearFiles();
                this.importVisible=false;
                this.getData();
            },
            //返回失败的钩子
            handleError(err, file, fileList){
                this.$message.error("导入失败");
                this.$refs.upload.clearFiles();
                this.importVisible=false;
                this.getData();
            },

            //选择两个文件时报错
            handleExceed(files, fileList) {
                this.$message.warning('请将已选择文件删除后，再重新选择文件');
            },
            //显示上传文件窗口
            handleImport(){
              this.importVisible=true
            },
            //提交上传文件
            submitUpload(){
                if(this.query.produceDate===''){
                    this.$message.warning("请选择生产计划时间")
                }else if (this.$refs.upload.uploadFiles.length===0) {
                    this.$message.warning("请选择要上传的文件")
                }else {
                    this.$refs.upload.submit();
                }
            },
            // 保存添加
            saveAdd() {
                this.$refs.form.validate(valid => {
                    if (valid) {
                        if(!this.checkAddForm()){
                            this.$message.warning("添加失败，该产线已分配任务");
                        }else {
                            console.log(this.form);
                            this.addVisible = false;
                            this.$axios.post('/api/plan/addPlan',this.form).then(res=>{
                                if(res.data.code==='200'){
                                    this.$message.success(res.data.message);
                                }else {
                                    this.$message.error(res.data.message);
                                }
                            }).catch(
                                error=>{
                                    this.$message.error("添加失败");
                                }
                            ).finally(()=>{
                                this.getData();
                            });
                        }

                    }
                    else {
                        this.$message.error('请检查输入');
                        console.log('error submit!!');
                        return false;
                    }
                })
            },
            // 触发搜索按钮
            handleSearch() {
                this.$axios({
                    method:"post",
                    url:"/api/plan/search",
                    data:{
                        productLine:this.query.productLine,
                        produceDate:this.query.produceDate
                    }
                }).then(res =>{
                    if (res.data.code!=='200') {
                        this.$message.error(res.data.message);
                    }else {
                        this.pageSplit(res.data.data);
                    }
                });

            },
            //分页
            pageSplit(data){
                this.pageTotal=data.length;
                let start= (this.query.pageIndex-1)*this.query.pageSize;
                let end = this.query.pageIndex*this.query.pageSize<this.pageTotal?this.query.pageIndex*this.query.pageSize:this.pageTotal;
                this.tableData=[];
                for (let i=start;i<end;i++){
                    this.tableData[i-start]=data[i];
                }
            },

            //添加操作
            handleAdd() {
                this.addVisible = true;
            },
            exportExcel () {
                /* out-table关联导出的dom节点  */
                var wb = XLSX.utils.table_to_book(document.querySelector('#out-table'));
                /* get binary string as output */
                var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'array' });
                try {
                    FileSaver.saveAs(new Blob([wbout], { type: 'application/octet-stream' }), '产品列表.xlsx')
                } catch (e) { if (typeof console !== 'undefined') console.log(e, wbout) }
                return wbout
            },
            // 分页导航
            handlePageChange(val) {

                this.$set(this.query, 'pageIndex', val);
                this.getData();
            },
            //判断是否有重复计划
            checkAddForm(){
                const length = this.tableData.length;
                for (let i = 0; i < length; i++){
                    if (this.form.productLine.id===this.tableData[i].productLine.id &&
                        this.dateFormat(this.form.produceDate) ===this.tableData[i].produceDate){
                        return false;
                    }
                }
                return true;
            },
            //导出计划
            exportExcel () {
                /* out-table关联导出的dom节点  */
                var wb = XLSX.utils.table_to_book(document.querySelector('#out-table'));
                /* get binary string as output */
                var wbout = XLSX.write(wb, { bookType: 'xlsx', bookSST: true, type: 'array' });
                try {
                    FileSaver.saveAs(new Blob([wbout], { type: 'application/octet-stream' }), ' 生产任务.xlsx')
                } catch (e) { if (typeof console !== 'undefined') console.log(e, wbout) }
                return wbout
            },
            //格式化时间
            dateFormat(dt){
                let year = dt.getFullYear();
                if(year<10){ year='0'+year }
                let month = dt.getMonth() + 1;
                if(month<10){ month='0'+month }
                let date = dt.getDate();
                if(date<10){ date='0'+date}
                return `${year}-${month}-${date}`;
            }

        }
    }
</script>

<style scoped>
    .handle-box {
        margin-bottom: 20px;
    }

    .handle-select {
        width: 120px;
    }

    .handle-search{
        width: 300px;
        display: inline-block;
    }

    .handle-input {
        width: 200px;
        display: inline-block;
    }
    .table {
        width: 100%;
        font-size: 14px;
    }
    .red {
        color: #ff0000;
    }
    .mr10 {
        margin-right: 10px;
    }
    .table-td-thumb {
        display: block;
        margin: auto;
        width: 40px;
        height: 40px;
    }

</style>